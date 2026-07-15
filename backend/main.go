package main

import (
	"log"
	"noted-backend/config"
	"noted-backend/database"
	"noted-backend/routes"

	"github.com/gin-gonic/gin"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Initialize database
	db := database.Connect(cfg)

	// Auto-migrate models
	database.Migrate(db)

	// Setup Gin router
	router := gin.Default()

	// Setup routes
	routes.Setup(router, db, cfg)

	// Start server
	log.Printf("Server starting on port %s", cfg.Port)
	log.Fatal(router.Run(":" + cfg.Port))
}