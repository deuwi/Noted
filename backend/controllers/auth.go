package controllers

import (
	"net/http"
	"noted-backend/middleware"
	"noted-backend/models"
	"noted-backend/services"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type AuthController struct {
	db          *gorm.DB
	authService *services.AuthService
}

func NewAuthController(db *gorm.DB, authService *services.AuthService) *AuthController {
	return &AuthController{
		db:          db,
		authService: authService,
	}
}

// POST /api/auth/verify - Vérifier le token Firebase
func (ac *AuthController) VerifyToken(c *gin.Context) {
	var request struct {
		Token string `json:"token" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify token with Firebase
	authUser, err := ac.authService.VerifyToken(request.Token)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	// Find or create user in database
	var user models.User
	
	result := ac.db.Where("firebase_uid = ?", authUser.UID).First(&user)
	if result.Error == gorm.ErrRecordNotFound {
		// Create new user with auto-generated UUID
		user = models.User{
			FirebaseUID: authUser.UID,
			Email:       authUser.Email,
			DisplayName: authUser.DisplayName,
			PhotoURL:    authUser.PhotoURL,
			Preferences: "{}",
		}
		
		if err := ac.db.Create(&user).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
			return
		}
	} else if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"user":  user,
		"valid": true,
	})
}

// POST /api/auth/refresh - Rafraîchir le token
func (ac *AuthController) RefreshToken(c *gin.Context) {
	user, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	// Create custom token (optionnel, selon vos besoins)
	token, err := ac.authService.CreateCustomToken(user.UID, nil)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"token": token,
		"user":  user,
	})
}

// POST /api/auth/logout - Déconnexion
func (ac *AuthController) Logout(c *gin.Context) {
	// Dans une implémentation basée sur Firebase, la déconnexion se fait côté client
	// Ici on peut juste confirmer la déconnexion
	c.JSON(http.StatusOK, gin.H{
		"message": "Logged out successfully",
	})
}