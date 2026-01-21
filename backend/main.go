package main

import (
	"encoding/json"
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

type Book struct {
	BookId           int     `json:"bookId" gorm:"primaryKey"`
	BookName         string  `json:"bookName"`
	Author           string  `json:"author"`
	Image            string  `json:"image"`
	Review           string  `json:"review"`
	TotalPages       int     `json:"totalPages"`
	Rating           float64 `json:"rating"`
	Category         string  `json:"category"`
	Tags             []string `json:"tags" gorm:"serializer:json"`
	Publisher        string  `json:"publisher"`
	YearOfPublishing int     `json:"yearOfPublishing"`
}

type User struct {
	ID       uint   `json:"id" gorm:"primaryKey"`
	Email    string `json:"email" gorm:"unique"`
	Password string `json:"-"`
	Name     string `json:"name"`
	Bio      string `json:"bio"`
	Location string `json:"location"`
	Avatar   string `json:"avatar"`
}

type UserPost struct {
	ID          uint   `json:"id" gorm:"primaryKey"`
	UserID      uint   `json:"userId"`
	Title       string `json:"title"`
	Description string `json:"description"`
	Genre       string `json:"genre"`
	Condition   string `json:"condition"` // new, good, fair
	PostType    string `json:"postType"` // sell, donate, lend
	Image       string `json:"image"`
	CreatedAt   time.Time `json:"createdAt"`
	User        User   `gorm:"foreignKey:UserID"`
}

type Watchlist struct {
	ID     uint `json:"id" gorm:"primaryKey"`
	UserID uint `json:"userId"`
	BookID int  `json:"bookId"`
	User   User `gorm:"foreignKey:UserID"`
	Book   Book `gorm:"foreignKey:BookID"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type RegisterRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

var db *gorm.DB
var jwtSecret = []byte("your-secret-key") // Change this in production

func initDB() {
	var err error
	db, err = gorm.Open(sqlite.Open("bookhive.db"), &gorm.Config{})
	if err != nil {
		panic("Failed to connect to database: " + err.Error())
	}
	db.AutoMigrate(&User{}, &Book{}, &Watchlist{}, &UserPost{})

	// Load books if not exist
	var count int64
	db.Model(&Book{}).Count(&count)
	if count == 0 {
		loadBooks()
	}
}

func loadBooks() {
	booksData, err := os.ReadFile("../public/booksData.json")
	if err != nil {
		panic("Failed to load books data: " + err.Error())
	}
	var books []Book
	if err := json.Unmarshal(booksData, &books); err != nil {
		panic("Failed to unmarshal books data: " + err.Error())
	}
	for _, book := range books {
		db.Create(&book)
	}
}

func authMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		tokenString := c.GetHeader("Authorization")
		if tokenString == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Missing token"})
			c.Abort()
			return
		}
		if len(tokenString) > 7 && tokenString[:7] == "Bearer " {
			tokenString = tokenString[7:]
		}
		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			return jwtSecret, nil
		})
		if err != nil || !token.Valid {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
			c.Abort()
			return
		}
		if claims, ok := token.Claims.(jwt.MapClaims); ok {
			c.Set("userId", uint(claims["userId"].(float64)))
		}
		c.Next()
	}
}

func main() {
	initDB()
	r := gin.Default()

	// CORS middleware
	r.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Origin, Content-Type, Authorization")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})

	// Public routes
	r.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"message": "Welcome to bookhive backend",
		})
	})

	r.GET("/debug/users", func(c *gin.Context) {
		var users []User
		db.Find(&users)
		c.JSON(http.StatusOK, users)
	})

	r.GET("/books", func(c *gin.Context) {
		var books []Book
		db.Find(&books)
		c.JSON(http.StatusOK, books)
	})

	r.POST("/register", func(c *gin.Context) {
		var req RegisterRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
			return
		}
		user := User{Email: req.Email, Password: string(hashedPassword)}
		if err := db.Create(&user).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "User already exists"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"message": "User registered"})
	})

	r.POST("/login", func(c *gin.Context) {
		var req LoginRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		var user User
		if err := db.Where("email = ?", req.Email).First(&user).Error; err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
			return
		}
		if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
			return
		}
		token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
			"userId": user.ID,
			"exp":    time.Now().Add(time.Hour * 24).Unix(),
		})
		tokenString, err := token.SignedString(jwtSecret)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate token"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"token": tokenString})
	})

	// Protected routes
	protected := r.Group("/")
	protected.Use(authMiddleware())
	{
		protected.GET("/watchlist", func(c *gin.Context) {
			userId, _ := c.Get("userId")
			var watchlist []Watchlist
			db.Preload("Book").Where("user_id = ?", userId).Find(&watchlist)
			c.JSON(http.StatusOK, watchlist)
		})

		protected.POST("/watchlist", func(c *gin.Context) {
			var req struct {
				BookID int `json:"bookId"`
			}
			if err := c.ShouldBindJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}
			userId, _ := c.Get("userId")
			watchlist := Watchlist{UserID: userId.(uint), BookID: req.BookID}
			if err := db.Create(&watchlist).Error; err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Already in watchlist"})
				return
			}
			c.JSON(http.StatusOK, gin.H{"message": "Added to watchlist"})
		})

		protected.DELETE("/watchlist/:id", func(c *gin.Context) {
			id := c.Param("id")
			userId, _ := c.Get("userId")
			db.Where("id = ? AND user_id = ?", id, userId).Delete(&Watchlist{})
			c.JSON(http.StatusOK, gin.H{"message": "Removed from watchlist"})
		})

		// User Profile endpoints
		protected.GET("/profile", func(c *gin.Context) {
			userId, _ := c.Get("userId")
			var user User
			db.First(&user, userId)
			c.JSON(http.StatusOK, user)
		})

		protected.PUT("/profile", func(c *gin.Context) {
			userId, _ := c.Get("userId")
			var user User
			if err := c.ShouldBindJSON(&user); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}
			db.Model(&User{}).Where("id = ?", userId).Updates(user)
			c.JSON(http.StatusOK, gin.H{"message": "Profile updated"})
		})

		// Book Posts endpoints
		protected.POST("/posts", func(c *gin.Context) {
			userId, _ := c.Get("userId")
			var post UserPost
			if err := c.ShouldBindJSON(&post); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}
			post.UserID = userId.(uint)
			post.CreatedAt = time.Now()
			if err := db.Create(&post).Error; err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusOK, post)
		})

		protected.GET("/my-posts", func(c *gin.Context) {
			userId, _ := c.Get("userId")
			var posts []UserPost
			db.Where("user_id = ?", userId).Preload("User").Order("created_at DESC").Find(&posts)
			c.JSON(http.StatusOK, posts)
		})

		protected.PUT("/posts/:id", func(c *gin.Context) {
			userId, _ := c.Get("userId")
			id := c.Param("id")
			var post UserPost
			if err := c.ShouldBindJSON(&post); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}
			db.Model(&UserPost{}).Where("id = ? AND user_id = ?", id, userId).Updates(post)
			c.JSON(http.StatusOK, gin.H{"message": "Post updated"})
		})

		protected.DELETE("/posts/:id", func(c *gin.Context) {
			userId, _ := c.Get("userId")
			id := c.Param("id")
			db.Where("id = ? AND user_id = ?", id, userId).Delete(&UserPost{})
			c.JSON(http.StatusOK, gin.H{"message": "Post deleted"})
		})
	}

	// Public endpoints
	r.GET("/posts", func(c *gin.Context) {
		var posts []UserPost
		db.Preload("User").Order("created_at DESC").Find(&posts)
		c.JSON(http.StatusOK, posts)
	})

	r.GET("/users/:id", func(c *gin.Context) {
		id := c.Param("id")
		var user User
		db.First(&user, id)
		c.JSON(http.StatusOK, user)
	})

	r.GET("/users/:id/posts", func(c *gin.Context) {
		userId := c.Param("id")
		var posts []UserPost
		db.Where("user_id = ?", userId).Preload("User").Order("created_at DESC").Find(&posts)
		c.JSON(http.StatusOK, posts)
	})

	r.Run(":8080")
}