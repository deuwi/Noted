package middleware

import (
	"log"
	"net/http"
	"strings"

	"noted-backend/config"
	"noted-backend/services"

	"github.com/gin-gonic/gin"
)

// CORS middleware
func CORS(cfg *config.Config) gin.HandlerFunc {
	return func(c *gin.Context) {
		origins := strings.Split(cfg.AllowedOrigins, ",")
		origin := c.Request.Header.Get("Origin")
		
		// Check if origin is allowed
		allowed := false
		for _, allowedOrigin := range origins {
			if strings.TrimSpace(allowedOrigin) == origin {
				allowed = true
				break
			}
		}
		
		if allowed {
			c.Header("Access-Control-Allow-Origin", origin)
		}
		
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH")
		c.Header("Access-Control-Allow-Headers", "Authorization, Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Accept, Origin, Cache-Control, X-Requested-With")
		c.Header("Access-Control-Allow-Credentials", "true")
		c.Header("Access-Control-Expose-Headers", "Content-Length, Content-Type, Content-Disposition")
		c.Header("Access-Control-Max-Age", "86400") // 24 hours

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	}
}

// Firebase Authentication middleware
func FirebaseAuth(authService *services.AuthService) gin.HandlerFunc {
	return func(c *gin.Context) {
		// Skip auth for some endpoints
		if c.Request.URL.Path == "/api/health" || 
		   strings.HasPrefix(c.Request.URL.Path, "/api/auth/") {
			c.Next()
			return
		}

		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Authorization header required"})
			c.Abort()
			return
		}

		if !strings.HasPrefix(authHeader, "Bearer ") {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid authorization format"})
			c.Abort()
			return
		}

		token := strings.TrimPrefix(authHeader, "Bearer ")
		
		// Don't log token content for security - only log attempt
		log.Printf("🔐 Auth verification attempt for path: %s", c.Request.URL.Path)
		
		// Verify Firebase token
		user, err := authService.VerifyToken(token)
		if err != nil {
			log.Printf("❌ Token verification failed for path: %s", c.Request.URL.Path)
			c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
			c.Abort()
			return
		}

		log.Printf("✅ User authenticated: %s", user.Email)

		// Store user in context
		c.Set("user", user)
		c.Next()
	}
}

// Get user from context
func GetUser(c *gin.Context) (*services.AuthUser, bool) {
	user, exists := c.Get("user")
	if !exists {
		return nil, false
	}
	authUser, ok := user.(*services.AuthUser)
	return authUser, ok
}