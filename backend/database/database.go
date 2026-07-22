package database

import (
	"fmt"
	"log"
	"os"
	"path/filepath"
	"sort"
	"strings"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectDB() {
	dbHost := os.Getenv("DB_HOST")
	dbPort := os.Getenv("DB_PORT")
	dbUser := os.Getenv("DB_USER")
	dbPassword := os.Getenv("DB_PASSWORD")
	dbName := os.Getenv("DB_NAME")

	// Connect without DB name first to create it if it doesn't exist
	dsnWithoutDB := fmt.Sprintf("%s:%s@tcp(%s:%s)/?charset=utf8mb4&parseTime=True&loc=Local", dbUser, dbPassword, dbHost, dbPort)
	tempDB, err := gorm.Open(mysql.Open(dsnWithoutDB), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect to MySQL server: %v", err)
	}

	// Create database if not exists
	createDBCommand := fmt.Sprintf("CREATE DATABASE IF NOT EXISTS %s CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;", dbName)
	tempDB.Exec(createDBCommand)

	// Now connect to the specific database (Note: multiStatements=true added for running migration scripts)
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local&multiStatements=true", dbUser, dbPassword, dbHost, dbPort, dbName)
	
	db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	DB = db
	log.Println("Database connection successfully established")

	runMigrations()
}

func runMigrations() {
	log.Println("Checking database migrations...")

	// Create a migration tracking table
	DB.Exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
		id INT AUTO_INCREMENT PRIMARY KEY,
		script_name VARCHAR(255) UNIQUE NOT NULL,
		executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	)`)

	files, err := os.ReadDir("db/migration")
	if err != nil {
		log.Printf("Warning: Could not read migration directory: %v", err)
		return
	}

	var sqlFiles []string
	for _, f := range files {
		if !f.IsDir() && strings.HasSuffix(f.Name(), ".sql") {
			sqlFiles = append(sqlFiles, f.Name())
		}
	}
	sort.Strings(sqlFiles) // Ensure V1 runs before V2

	for _, file := range sqlFiles {
		var count int64
		DB.Raw("SELECT count(*) FROM schema_migrations WHERE script_name = ?", file).Scan(&count)
		
		if count == 0 {
			log.Printf("Executing migration: %s", file)
			
			content, err := os.ReadFile(filepath.Join("db/migration", file))
			if err != nil {
				log.Fatalf("Failed to read migration file %s: %v", file, err)
			}
			
			// Execute the entire SQL script at once (requires multiStatements=true in DSN)
			if err := DB.Exec(string(content)).Error; err != nil {
				log.Fatalf("Migration %s failed: %v", file, err)
			}

			// Record execution
			DB.Exec("INSERT INTO schema_migrations (script_name) VALUES (?)", file)
			log.Printf("Successfully applied migration: %s", file)
		}
	}
	log.Println("Database schema is up to date!")
}
