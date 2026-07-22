package main

import (
	"log"

	"EduSoft/api"
	"EduSoft/database"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// Load .env file
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found")
	}

	// Connect to Database
	database.ConnectDB()

	// Run Database Migrations
	log.Println("Skipping GORM AutoMigrate. Database migrations are managed by Flyway (see db/migration/ folder).")
	// err := database.DB.AutoMigrate(&models.School{}, &models.User{})
	// if err != nil {
	// 	log.Fatalf("Migration failed: %v", err)
	// }
	// log.Println("Database migration completed!")

	// Setup Router
	r := gin.Default()

	// 1. Phục vụ các API
	apiGroup := r.Group("/api")
	{
		apiGroup.GET("/ping", func(c *gin.Context) {
			c.JSON(200, gin.H{
				"message": "pong",
			})
		})
		
		authGroup := apiGroup.Group("/auth")
		{
			authGroup.POST("/register", api.Register)
			authGroup.POST("/login", api.Login)
		}
	}

	// 2. Phục vụ giao diện tĩnh của ReactJS (Frontend)
	// Trỏ tới thư mục dist của frontend sau khi chạy npm run build
	r.Static("/assets", "../frontend/dist/assets")
	r.NoRoute(func(c *gin.Context) {
		c.File("../frontend/dist/index.html")
	})

	// Run Server
	port := "8080"
	log.Printf("Server running on port %s", port)
	r.Run(":" + port)
}
