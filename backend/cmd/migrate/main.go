package main

import (
	"fmt"
	"log"
	"os"

	"zonal-hawking/backend/internal/database"
	"zonal-hawking/backend/internal/model"

	"github.com/joho/godotenv"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func main() {
	// Load env
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found")
	}

	// Connect to DB
	db, err := database.Connect()
	if err != nil {
		log.Fatalf("Could not connect to database: %v", err)
	}

	fmt.Println("Running migrations...")

	// Auto migrate
	err = db.AutoMigrate(&model.User{})
	if err != nil {
		log.Fatalf("Migration failed: %v", err)
	}

	fmt.Println("Migration completed successfully!")

	// Seed data
	seedData(db)
}

func seedData(db *gorm.DB) {
	fmt.Println("Checking if seeding is needed...")

	var count int64
	db.Model(&model.User{}).Count(&count)
	if count > 0 {
		fmt.Println("Database already seeded. Skipping...")
		return
	}

	fmt.Println("Seeding default users...")

	// Hash passwords
	adminPass, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
	kasirPass, _ := bcrypt.GenerateFromPassword([]byte("kasir123"), bcrypt.DefaultCost)

	// Default admin
	admin := model.User{
		Username:    "admin",
		Name:        "Administrator",
		Email:       "admin@vchpos.com",
		Password:    string(adminPass),
		Role:        "admin",
		Gender:      "male",
		PhoneNumber: "081234567890",
		Address:     "Jl. Administrator No. 1, Jakarta",
		Active:      true,
	}

	// Default kasir
	kasir := model.User{
		Username:    "kasir",
		Name:        "Kasir Satu",
		Email:       "kasir@vchpos.com",
		Password:    string(kasirPass),
		Role:        "kasir",
		Gender:      "female",
		PhoneNumber: "089876543210",
		Address:     "Jl. Kasir No. 2, Jakarta",
		Active:      true,
	}

	// Create users
	if err := db.Create(&admin).Error; err != nil {
		log.Printf("Error creating admin: %v", err)
	} else {
		fmt.Println("✓ Admin user created")
	}

	if err := db.Create(&kasir).Error; err != nil {
		log.Printf("Error creating kasir: %v", err)
	} else {
		fmt.Println("✓ Kasir user created")
	}

	fmt.Println("\nSeed data completed!")
	fmt.Println("\nDefault Credentials:")
	fmt.Println("  Admin:  admin / admin123")
	fmt.Println("  Kasir:  kasir / kasir123")

	os.Exit(0)
}
