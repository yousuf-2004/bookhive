package main

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"net/mail"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

// ---------- Models ----------

type Book struct {
	BookId           int      `json:"bookId" gorm:"primaryKey"`
	BookName         string   `json:"bookName"`
	Author           string   `json:"author"`
	Image            string   `json:"image"`
	Review           string   `json:"review"`
	TotalPages       int      `json:"totalPages"`
	Rating           float64  `json:"rating"`
	Category         string   `json:"category"`
	Tags             []string `json:"tags" gorm:"serializer:json"`
	Publisher        string   `json:"publisher"`
	YearOfPublishing int      `json:"yearOfPublishing"`
}

type User struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	Email     string    `json:"email" gorm:"uniqueIndex"`
	Password  string    `json:"-"`
	Name      string    `json:"name"`
	Bio       string    `json:"bio"`
	Location  string    `json:"location"`
	Avatar    string    `json:"avatar"`
	CreatedAt time.Time `json:"createdAt"`
}

type UserPost struct {
	ID          uint      `json:"id" gorm:"primaryKey"`
	UserID      uint      `json:"userId" gorm:"index"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
	Genre       string    `json:"genre"`
	Condition   string    `json:"condition"` // new, good, fair
	PostType    string    `json:"postType"`  // sell, donate, lend
	Image       string    `json:"image"`
	CreatedAt   time.Time `json:"createdAt"`
	User        *User     `json:"user,omitempty" gorm:"foreignKey:UserID"`
}

// Watchlist is a user's shelf entry. ListType is one of: read, wishlist, borrowed.
type Watchlist struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	UserID    uint      `json:"userId" gorm:"uniqueIndex:idx_user_book_list"`
	BookID    int       `json:"bookId" gorm:"uniqueIndex:idx_user_book_list"`
	ListType  string    `json:"listType" gorm:"uniqueIndex:idx_user_book_list;default:read"`
	CreatedAt time.Time `json:"createdAt"`
	Book      *Book     `json:"book,omitempty" gorm:"foreignKey:BookID;references:BookId"`
}

var validLists = map[string]bool{"read": true, "wishlist": true, "borrowed": true}
var validPostTypes = map[string]bool{"lend": true, "sell": true, "donate": true}
var validConditions = map[string]bool{"new": true, "good": true, "fair": true}

// ---------- Setup ----------

var db *gorm.DB
var jwtSecret []byte

func getenv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func initDB() {
	var err error
	db, err = gorm.Open(sqlite.Open(getenv("DB_PATH", "bookhive.db")), &gorm.Config{})
	if err != nil {
		log.Fatalf("failed to connect to database: %v", err)
	}
	// Rows created before list types existed are "read" entries.
	if db.Migrator().HasTable(&Watchlist{}) && !db.Migrator().HasColumn(&Watchlist{}, "ListType") {
		db.Migrator().AddColumn(&Watchlist{}, "ListType")
		db.Model(&Watchlist{}).Where("list_type IS NULL OR list_type = ''").Update("list_type", "read")
	}
	if err := db.AutoMigrate(&User{}, &Book{}, &Watchlist{}, &UserPost{}); err != nil {
		log.Fatalf("failed to migrate database: %v", err)
	}

	var count int64
	db.Model(&Book{}).Count(&count)
	if count == 0 {
		loadBooks()
	}
}

func loadBooks() {
	data, err := os.ReadFile(getenv("BOOKS_DATA", "../public/booksData.json"))
	if err != nil {
		log.Fatalf("failed to load books data: %v", err)
	}
	var books []Book
	if err := json.Unmarshal(data, &books); err != nil {
		log.Fatalf("failed to parse books data: %v", err)
	}
	if err := db.Create(&books).Error; err != nil {
		log.Fatalf("failed to seed books: %v", err)
	}
	log.Printf("seeded %d books", len(books))
}

// ---------- Helpers ----------

func fail(c *gin.Context, status int, msg string) {
	c.AbortWithStatusJSON(status, gin.H{"error": msg})
}

func currentUserID(c *gin.Context) uint {
	return c.MustGet("userId").(uint)
}

func issueToken(userID uint) (string, error) {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"userId": userID,
		"exp":    time.Now().Add(7 * 24 * time.Hour).Unix(),
	})
	return token.SignedString(jwtSecret)
}

func authMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		tokenString := strings.TrimPrefix(c.GetHeader("Authorization"), "Bearer ")
		if tokenString == "" {
			fail(c, http.StatusUnauthorized, "Missing token")
			return
		}
		token, err := jwt.Parse(tokenString, func(t *jwt.Token) (interface{}, error) {
			if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, errors.New("unexpected signing method")
			}
			return jwtSecret, nil
		})
		if err != nil || !token.Valid {
			fail(c, http.StatusUnauthorized, "Invalid or expired token")
			return
		}
		claims, ok := token.Claims.(jwt.MapClaims)
		id, idOk := claims["userId"].(float64)
		if !ok || !idOk {
			fail(c, http.StatusUnauthorized, "Invalid token claims")
			return
		}
		c.Set("userId", uint(id))
		c.Next()
	}
}

func corsMiddleware() gin.HandlerFunc {
	origin := getenv("CORS_ORIGIN", "*")
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", origin)
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Origin, Content-Type, Authorization")
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}

func validatePost(p *UserPost) string {
	p.Title = strings.TrimSpace(p.Title)
	p.Description = strings.TrimSpace(p.Description)
	if p.Title == "" || p.Description == "" {
		return "Title and description are required"
	}
	if len(p.Title) > 200 || len(p.Description) > 2000 {
		return "Title or description is too long"
	}
	if p.PostType == "" {
		p.PostType = "lend"
	}
	if p.Condition == "" {
		p.Condition = "good"
	}
	if !validPostTypes[p.PostType] {
		return "Type must be lend, sell or donate"
	}
	if !validConditions[p.Condition] {
		return "Condition must be new, good or fair"
	}
	return ""
}

// ---------- Handlers ----------

func register(c *gin.Context) {
	var req struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		fail(c, http.StatusBadRequest, "Invalid request body")
		return
	}
	req.Email = strings.ToLower(strings.TrimSpace(req.Email))
	req.Name = strings.TrimSpace(req.Name)
	if _, err := mail.ParseAddress(req.Email); err != nil {
		fail(c, http.StatusBadRequest, "Please enter a valid email address")
		return
	}
	if len(req.Password) < 6 {
		fail(c, http.StatusBadRequest, "Password must be at least 6 characters")
		return
	}
	hashed, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		fail(c, http.StatusInternalServerError, "Failed to hash password")
		return
	}
	user := User{Email: req.Email, Password: string(hashed), Name: req.Name}
	if err := db.Create(&user).Error; err != nil {
		fail(c, http.StatusConflict, "An account with this email already exists")
		return
	}
	token, err := issueToken(user.ID)
	if err != nil {
		fail(c, http.StatusInternalServerError, "Failed to generate token")
		return
	}
	c.JSON(http.StatusCreated, gin.H{"token": token, "user": user})
}

func login(c *gin.Context) {
	var req struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		fail(c, http.StatusBadRequest, "Invalid request body")
		return
	}
	var user User
	email := strings.ToLower(strings.TrimSpace(req.Email))
	if err := db.Where("email = ?", email).First(&user).Error; err != nil {
		fail(c, http.StatusUnauthorized, "Invalid email or password")
		return
	}
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
		fail(c, http.StatusUnauthorized, "Invalid email or password")
		return
	}
	token, err := issueToken(user.ID)
	if err != nil {
		fail(c, http.StatusInternalServerError, "Failed to generate token")
		return
	}
	c.JSON(http.StatusOK, gin.H{"token": token, "user": user})
}

func listBooks(c *gin.Context) {
	var books []Book
	db.Order("book_id").Find(&books)
	c.JSON(http.StatusOK, books)
}

func getBook(c *gin.Context) {
	var book Book
	if err := db.First(&book, "book_id = ?", c.Param("id")).Error; err != nil {
		fail(c, http.StatusNotFound, "Book not found")
		return
	}
	c.JSON(http.StatusOK, book)
}

func getShelf(c *gin.Context) {
	q := db.Preload("Book").Where("user_id = ?", currentUserID(c)).Order("created_at DESC")
	if list := c.Query("list"); list != "" {
		q = q.Where("list_type = ?", list)
	}
	var items []Watchlist
	q.Find(&items)
	c.JSON(http.StatusOK, items)
}

func addToShelf(c *gin.Context) {
	var req struct {
		BookID   int    `json:"bookId"`
		ListType string `json:"listType"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		fail(c, http.StatusBadRequest, "Invalid request body")
		return
	}
	if req.ListType == "" {
		req.ListType = "read"
	}
	if !validLists[req.ListType] {
		fail(c, http.StatusBadRequest, "List must be read, wishlist or borrowed")
		return
	}
	var book Book
	if err := db.First(&book, "book_id = ?", req.BookID).Error; err != nil {
		fail(c, http.StatusNotFound, "Book not found")
		return
	}
	userID := currentUserID(c)
	// Reading a book removes it from the wishlist.
	if req.ListType == "read" {
		db.Where("user_id = ? AND book_id = ? AND list_type = ?", userID, req.BookID, "wishlist").Delete(&Watchlist{})
	}
	if req.ListType == "wishlist" {
		var n int64
		db.Model(&Watchlist{}).Where("user_id = ? AND book_id = ? AND list_type = ?", userID, req.BookID, "read").Count(&n)
		if n > 0 {
			fail(c, http.StatusConflict, "You have already read this book")
			return
		}
	}
	item := Watchlist{UserID: userID, BookID: req.BookID, ListType: req.ListType}
	if err := db.Create(&item).Error; err != nil {
		fail(c, http.StatusConflict, "This book is already in your "+req.ListType+" list")
		return
	}
	item.Book = &book
	c.JSON(http.StatusCreated, item)
}

func removeFromShelf(c *gin.Context) {
	res := db.Where("id = ? AND user_id = ?", c.Param("id"), currentUserID(c)).Delete(&Watchlist{})
	if res.RowsAffected == 0 {
		fail(c, http.StatusNotFound, "Item not found")
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Removed"})
}

func getProfile(c *gin.Context) {
	var user User
	if err := db.First(&user, currentUserID(c)).Error; err != nil {
		fail(c, http.StatusNotFound, "User not found")
		return
	}
	c.JSON(http.StatusOK, user)
}

func updateProfile(c *gin.Context) {
	var req struct {
		Name     string `json:"name"`
		Bio      string `json:"bio"`
		Location string `json:"location"`
		Avatar   string `json:"avatar"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		fail(c, http.StatusBadRequest, "Invalid request body")
		return
	}
	userID := currentUserID(c)
	// Select allows clearing fields back to empty strings.
	db.Model(&User{ID: userID}).Select("Name", "Bio", "Location", "Avatar").Updates(User{
		Name: strings.TrimSpace(req.Name), Bio: strings.TrimSpace(req.Bio),
		Location: strings.TrimSpace(req.Location), Avatar: strings.TrimSpace(req.Avatar),
	})
	var user User
	db.First(&user, userID)
	c.JSON(http.StatusOK, user)
}

func getStats(c *gin.Context) {
	userID := currentUserID(c)
	stats := gin.H{}
	var posts int64
	db.Model(&UserPost{}).Where("user_id = ?", userID).Count(&posts)
	stats["posts"] = posts
	for list := range validLists {
		var n int64
		db.Model(&Watchlist{}).Where("user_id = ? AND list_type = ?", userID, list).Count(&n)
		stats[list] = n
	}
	var pages int64
	db.Model(&Watchlist{}).Joins("JOIN books ON books.book_id = watchlists.book_id").
		Where("watchlists.user_id = ? AND watchlists.list_type = ?", userID, "read").
		Select("COALESCE(SUM(books.total_pages), 0)").Scan(&pages)
	stats["pagesRead"] = pages
	c.JSON(http.StatusOK, stats)
}

func createPost(c *gin.Context) {
	var post UserPost
	if err := c.ShouldBindJSON(&post); err != nil {
		fail(c, http.StatusBadRequest, "Invalid request body")
		return
	}
	if msg := validatePost(&post); msg != "" {
		fail(c, http.StatusBadRequest, msg)
		return
	}
	post.ID = 0
	post.User = nil
	post.UserID = currentUserID(c)
	if err := db.Create(&post).Error; err != nil {
		fail(c, http.StatusInternalServerError, "Failed to create post")
		return
	}
	c.JSON(http.StatusCreated, post)
}

func updatePost(c *gin.Context) {
	var existing UserPost
	if err := db.Where("id = ? AND user_id = ?", c.Param("id"), currentUserID(c)).First(&existing).Error; err != nil {
		fail(c, http.StatusNotFound, "Post not found")
		return
	}
	var req UserPost
	if err := c.ShouldBindJSON(&req); err != nil {
		fail(c, http.StatusBadRequest, "Invalid request body")
		return
	}
	if msg := validatePost(&req); msg != "" {
		fail(c, http.StatusBadRequest, msg)
		return
	}
	db.Model(&existing).Select("Title", "Description", "Genre", "Condition", "PostType", "Image").Updates(UserPost{
		Title: req.Title, Description: req.Description, Genre: req.Genre,
		Condition: req.Condition, PostType: req.PostType, Image: req.Image,
	})
	c.JSON(http.StatusOK, existing)
}

func deletePost(c *gin.Context) {
	res := db.Where("id = ? AND user_id = ?", c.Param("id"), currentUserID(c)).Delete(&UserPost{})
	if res.RowsAffected == 0 {
		fail(c, http.StatusNotFound, "Post not found")
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Post deleted"})
}

func postsQuery() *gorm.DB {
	return db.Preload("User").Order("created_at DESC")
}

func listPosts(c *gin.Context) {
	var posts []UserPost
	postsQuery().Find(&posts)
	c.JSON(http.StatusOK, posts)
}

func myPosts(c *gin.Context) {
	var posts []UserPost
	postsQuery().Where("user_id = ?", currentUserID(c)).Find(&posts)
	c.JSON(http.StatusOK, posts)
}

func getUser(c *gin.Context) {
	var user User
	if err := db.First(&user, c.Param("id")).Error; err != nil {
		fail(c, http.StatusNotFound, "User not found")
		return
	}
	c.JSON(http.StatusOK, user)
}

func userPosts(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		fail(c, http.StatusBadRequest, "Invalid user id")
		return
	}
	var posts []UserPost
	postsQuery().Where("user_id = ?", id).Find(&posts)
	c.JSON(http.StatusOK, posts)
}

func setupRouter() *gin.Engine {
	r := gin.Default()
	r.Use(corsMiddleware())

	r.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"message": "Welcome to the BookHive API"})
	})
	r.GET("/health", func(c *gin.Context) { c.JSON(http.StatusOK, gin.H{"status": "ok"}) })

	r.POST("/register", register)
	r.POST("/login", login)
	r.GET("/books", listBooks)
	r.GET("/books/:id", getBook)
	r.GET("/posts", listPosts)
	r.GET("/users/:id", getUser)
	r.GET("/users/:id/posts", userPosts)

	auth := r.Group("/", authMiddleware())
	auth.GET("/watchlist", getShelf)
	auth.POST("/watchlist", addToShelf)
	auth.DELETE("/watchlist/:id", removeFromShelf)
	auth.GET("/profile", getProfile)
	auth.PUT("/profile", updateProfile)
	auth.GET("/profile/stats", getStats)
	auth.GET("/my-posts", myPosts)
	auth.POST("/posts", createPost)
	auth.PUT("/posts/:id", updatePost)
	auth.DELETE("/posts/:id", deletePost)

	return r
}

func main() {
	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		secret = "dev-only-insecure-secret"
		log.Println("WARNING: JWT_SECRET is not set; using an insecure development secret")
	}
	jwtSecret = []byte(secret)

	initDB()
	addr := ":" + getenv("PORT", "8080")
	log.Printf("BookHive API listening on %s", addr)
	if err := setupRouter().Run(addr); err != nil {
		log.Fatal(err)
	}
}
