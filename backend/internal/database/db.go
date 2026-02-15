package database

import (
	"fmt"
	"log"
	"os"

	"zonal-hawking/backend/internal/model"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

func Connect() (*gorm.DB, error) {
	dsn := os.Getenv("DB_DSN")
	if dsn == "" {
		dsn = "root:@tcp(127.0.0.1:3306)/pos_db?charset=utf8mb4&parseTime=True&loc=Local"
	}

	db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil {
		return nil, fmt.Errorf("failed to connect to database: %w", err)
	}

	log.Println("Database connected successfully")

	return db, nil
}

func MigrateAndSeed(db *gorm.DB) error {
	// AutoMigrate
	if err := db.AutoMigrate(&model.User{}); err != nil {
		return fmt.Errorf("failed to migrate database: %w", err)
	}

	// Seed default admin
	var admin model.User
	if err := db.Where("username = ?", "admin").First(&admin).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			log.Println("Seeding default admin...")
			hashedPassword, _ := bcrypt.GenerateFromPassword([]byte("password"), bcrypt.DefaultCost)
			admin = model.User{
				Username: "admin",
				Name:     "Administrator",
				Role:     "admin",
				Password: string(hashedPassword),
			}
			if err := db.Create(&admin).Error; err != nil {
				log.Printf("Failed to seed admin: %v", err)
			} else {
				log.Println("Default user created: admin / password (Role: admin)")
			}
		}
	} else {
		// Ensure admin has admin role (migration fix)
		if admin.Role != "admin" {
			admin.Role = "admin"
			db.Save(&admin)
			log.Println("Admin role updated to 'admin'")
		}
	}

	// Seed default kasir
	var kasir model.User
	if err := db.Where("username = ?", "kasir").First(&kasir).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			log.Println("Seeding default kasir...")
			hashedPassword, _ := bcrypt.GenerateFromPassword([]byte("password"), bcrypt.DefaultCost)
			kasir = model.User{
				Username: "kasir",
				Name:     "Cashier One",
				Role:     "kasir",
				Password: string(hashedPassword),
			}
			if err := db.Create(&kasir).Error; err != nil {
				log.Printf("Failed to seed kasir: %v", err)
			} else {
				log.Println("Default user created: kasir / password (Role: kasir)")
			}
		}
	}

	return nil
}
