package controllers

import (
	"encoding/json"
	"net/http"
	"noted-backend/middleware"
	"noted-backend/models"
	"noted-backend/services"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type UserController struct {
	db *gorm.DB
}

func NewUserController(db *gorm.DB) *UserController {
	return &UserController{db: db}
}

// GET /api/user/profile - Récupérer le profil utilisateur
func (uc *UserController) GetProfile(c *gin.Context) {
	authUser, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	user, err := services.GetOrCreateUser(uc.db, authUser)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to resolve user"})
		return
	}

	c.JSON(http.StatusOK, user)
}

// PUT /api/user/profile - Mettre à jour le profil utilisateur
func (uc *UserController) UpdateProfile(c *gin.Context) {
	authUser, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	var input models.UserInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	result := uc.db.Where("firebase_uid = ?", authUser.UID).First(&user)
	if result.Error != nil {
		if result.Error == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "User profile not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	// Update fields
	if input.DisplayName != "" {
		user.DisplayName = input.DisplayName
	}
	if input.PhotoURL != "" {
		user.PhotoURL = input.PhotoURL
	}

	result = uc.db.Save(&user)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	c.JSON(http.StatusOK, user)
}

// GET /api/user/preferences - Récupérer les préférences utilisateur
func (uc *UserController) GetPreferences(c *gin.Context) {
	authUser, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	var user models.User
	result := uc.db.Where("firebase_uid = ?", authUser.UID).First(&user)
	if result.Error != nil {
		if result.Error == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "User profile not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	// Parse preferences JSON
	var preferences map[string]interface{}
	if err := json.Unmarshal([]byte(user.Preferences), &preferences); err != nil {
		// Return empty preferences if parsing fails
		preferences = make(map[string]interface{})
	}

	c.JSON(http.StatusOK, gin.H{
		"preferences": preferences,
	})
}

// PUT /api/user/preferences - Mettre à jour les préférences utilisateur
func (uc *UserController) UpdatePreferences(c *gin.Context) {
	authUser, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	var preferences map[string]interface{}
	if err := c.ShouldBindJSON(&preferences); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	result := uc.db.Where("firebase_uid = ?", authUser.UID).First(&user)
	if result.Error != nil {
		if result.Error == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "User profile not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	// Convert preferences to JSON string
	preferencesJSON, err := json.Marshal(preferences)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to serialize preferences"})
		return
	}

	user.Preferences = string(preferencesJSON)

	result = uc.db.Save(&user)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"preferences": preferences,
		"message":     "Preferences updated successfully",
	})
}