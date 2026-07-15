package services

import (
	"errors"
	"log"

	"noted-backend/models"

	"gorm.io/gorm"
)

// GetOrCreateUser finds a local user by Firebase UID or creates one from Firebase auth data.
func GetOrCreateUser(db *gorm.DB, authUser *AuthUser) (*models.User, error) {
	var localUser models.User
	err := db.Where("firebase_uid = ?", authUser.UID).First(&localUser).Error
	if err == nil {
		return &localUser, nil
	}

	if !errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, err
	}

	log.Printf("Auto-provisioning user with Firebase UID: %s", authUser.UID)

	localUser = models.User{
		FirebaseUID: authUser.UID,
		Email:       authUser.Email,
		DisplayName: authUser.DisplayName,
		PhotoURL:    authUser.PhotoURL,
		Preferences: "{}",
	}

	if err := db.Create(&localUser).Error; err != nil {
		log.Printf("Failed to create user: %v", err)
		return nil, err
	}

	log.Printf("Successfully created user with ID: %v", localUser.UserID)
	return &localUser, nil
}
