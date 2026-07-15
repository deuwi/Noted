package database

import (
	"fmt"
	"log"
	"noted-backend/config"
	"noted-backend/models"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

func Connect(cfg *config.Config) *gorm.DB {
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local",
		cfg.DBUser,
		cfg.DBPassword,
		cfg.DBHost,
		cfg.DBPort,
		cfg.DBName,
	)

	db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	log.Println("Database connected successfully")
	return db
}

func Migrate(db *gorm.DB) {
	log.Println("Starting database migration...")
	
	// Migrate tables without dropping them - preserve existing data
	err := db.AutoMigrate(
		&models.User{},
		&models.Note{},
		&models.List{},
		&models.Task{},
		&models.FileUpload{},
		&models.CalendarEvent{},
	)
	
	if err != nil {
		log.Fatal("Failed to migrate database:", err)
	}
	log.Println("Database migration completed successfully")
}