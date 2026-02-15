package main

import (
	"zonal-hawking/backend/internal/database"
	"zonal-hawking/backend/internal/handler"
	"zonal-hawking/backend/internal/middleware"
	"zonal-hawking/backend/internal/repository"
	"zonal-hawking/backend/internal/service"
	"zonal-hawking/backend/internal/util/response"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// Load env
	if err := godotenv.Load(); err != nil {
		// Non-fatal, use defaults
	}

	// Connect to DB
	db, err := database.Connect()
	if err != nil {
		panic("Could not connect to database: " + err.Error())
	}

	// Dependency Injection - Auth
	userRepo := repository.NewUserRepository(db)
	authService := service.NewAuthService(userRepo)
	authHandler := handler.NewAuthHandler(authService)

	// Dependency Injection - User Management
	cashierRepo := repository.NewCashierRepository(db)
	cashierService := service.NewCashierService(cashierRepo)
	cashierHandler := handler.NewCashierHandler(cashierService)

	// Router
	r := gin.Default()

	// CORS
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173", "http://localhost:5174"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// Public Routes
	api := r.Group("/api")
	{
		// Health check
		api.GET("/health", func(c *gin.Context) {
			response.Success(c, "Service is healthy", gin.H{
				"service": "vch-pos-api",
				"version": "1.0.0",
			})
		})

		// Auth endpoints
		api.POST("/admin/login", authHandler.AdminLogin)
		api.POST("/register", authHandler.Register)
		api.POST("/refresh", authHandler.RefreshToken)
	}

	// Protected Admin Routes
	admin := r.Group("/api/admin")
	admin.Use(middleware.AuthMiddleware(), middleware.AdminOnly())
	{
		// Dashboard
		admin.GET("/dashboard", func(c *gin.Context) {
			userID, _ := c.Get("user_id")
			role, _ := c.Get("role")
			response.Success(c, "Dashboard data retrieved", gin.H{
				"user_id": userID,
				"role":    role,
				"stats": gin.H{
					"total_users":   0,
					"total_orders":  0,
					"today_revenue": 0,
				},
			})
		})

		// User Management
		admin.GET("/users", cashierHandler.ListUsers)
		admin.POST("/users", cashierHandler.CreateUser)
		admin.GET("/users/:id", cashierHandler.GetUser)
		admin.PUT("/users/:id", cashierHandler.UpdateUser)
		admin.DELETE("/users/:id", cashierHandler.DeleteUser)
		admin.PUT("/users/:id/password", cashierHandler.UpdatePassword)
		admin.PUT("/users/:id/toggle", cashierHandler.ToggleActive)
	}

	// Start server
	r.Run(":8080")
}
