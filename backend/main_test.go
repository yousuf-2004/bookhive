package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"

	"github.com/gin-gonic/gin"
)

func setupTest(t *testing.T) *gin.Engine {
	t.Helper()
	gin.SetMode(gin.TestMode)
	t.Setenv("DB_PATH", filepath.Join(t.TempDir(), "test.db"))
	jwtSecret = []byte("test-secret")
	initDB()
	return setupRouter()
}

func do(t *testing.T, r *gin.Engine, method, path, token string, body any) (int, map[string]any, []any) {
	t.Helper()
	var buf bytes.Buffer
	if body != nil {
		json.NewEncoder(&buf).Encode(body)
	}
	req := httptest.NewRequest(method, path, &buf)
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	var obj map[string]any
	var arr []any
	if json.Unmarshal(w.Body.Bytes(), &obj) != nil {
		json.Unmarshal(w.Body.Bytes(), &arr)
	}
	return w.Code, obj, arr
}

func TestAuthShelfAndPosts(t *testing.T) {
	r := setupTest(t)

	code, res, _ := do(t, r, "POST", "/register", "", map[string]string{"name": "Ann", "email": "Ann@Example.com", "password": "secret1"})
	if code != http.StatusCreated {
		t.Fatalf("register: got %d %v", code, res)
	}
	if code, _, _ := do(t, r, "POST", "/register", "", map[string]string{"email": "ann@example.com", "password": "secret1"}); code != http.StatusConflict {
		t.Fatalf("duplicate register: got %d", code)
	}
	if code, _, _ := do(t, r, "POST", "/login", "", map[string]string{"email": "ann@example.com", "password": "wrong"}); code != http.StatusUnauthorized {
		t.Fatalf("bad login: got %d", code)
	}
	_, res, _ = do(t, r, "POST", "/login", "", map[string]string{"email": "ann@example.com", "password": "secret1"})
	token, _ := res["token"].(string)
	if token == "" {
		t.Fatal("login returned no token")
	}
	if code, _, _ := do(t, r, "GET", "/watchlist", "", nil); code != http.StatusUnauthorized {
		t.Fatalf("unauthenticated watchlist: got %d", code)
	}

	// Wishlist, then read: the wishlist entry is replaced.
	do(t, r, "POST", "/watchlist", token, map[string]any{"bookId": 3, "listType": "wishlist"})
	do(t, r, "POST", "/watchlist", token, map[string]any{"bookId": 1, "listType": "wishlist"})
	if code, _, _ := do(t, r, "POST", "/watchlist", token, map[string]any{"bookId": 1, "listType": "read"}); code != http.StatusCreated {
		t.Fatalf("mark read: got %d", code)
	}
	if code, _, _ := do(t, r, "POST", "/watchlist", token, map[string]any{"bookId": 1, "listType": "read"}); code != http.StatusConflict {
		t.Fatalf("duplicate read: got %d", code)
	}
	_, _, items := do(t, r, "GET", "/watchlist", token, nil)
	if len(items) != 2 {
		t.Fatalf("expected 2 shelf items, got %d", len(items))
	}
	// Each entry's embedded book must match its bookId.
	for _, it := range items {
		m := it.(map[string]any)
		if m["bookId"] != m["book"].(map[string]any)["bookId"] {
			t.Fatalf("shelf item has mismatched book: %v", m)
		}
	}

	code, post, _ := do(t, r, "POST", "/posts", token, map[string]string{"title": "Dune", "description": "Lending", "postType": "lend"})
	if code != http.StatusCreated {
		t.Fatalf("create post: got %d %v", code, post)
	}
	if code, _, _ := do(t, r, "POST", "/posts", token, map[string]string{"title": "x", "description": "y", "postType": "steal"}); code != http.StatusBadRequest {
		t.Fatalf("invalid post type: got %d", code)
	}
	_, _, posts := do(t, r, "GET", "/posts", "", nil)
	if len(posts) != 1 || posts[0].(map[string]any)["user"].(map[string]any)["name"] != "Ann" {
		t.Fatalf("public posts should include owner: %v", posts)
	}

	_, stats, _ := do(t, r, "GET", "/profile/stats", token, nil)
	if stats["read"].(float64) != 1 || stats["wishlist"].(float64) != 1 || stats["posts"].(float64) != 1 || stats["pagesRead"].(float64) != 192 {
		t.Fatalf("unexpected stats: %v", stats)
	}
}
