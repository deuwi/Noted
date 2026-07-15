package services

import (
	"context"
	"encoding/json"
	"log"

	"noted-backend/config"

	firebase "firebase.google.com/go/v4"
	"firebase.google.com/go/v4/auth"
	"google.golang.org/api/option"
)

type AuthService struct {
	client *auth.Client
}

type AuthUser struct {
	UID         string `json:"uid"`
	Email       string `json:"email"`
	DisplayName string `json:"displayName"`
	PhotoURL    string `json:"photoUrl"`
}

func NewAuthService(cfg *config.Config) *AuthService {
	ctx := context.Background()
	
	// Initialize Firebase Admin SDK
	opt := option.WithCredentialsFile(cfg.FirebaseCredentialsPath)
	app, err := firebase.NewApp(ctx, nil, opt)
	if err != nil {
		log.Fatalf("Error initializing Firebase app: %v", err)
	}

	client, err := app.Auth(ctx)
	if err != nil {
		log.Fatalf("Error getting Auth client: %v", err)
	}

	return &AuthService{client: client}
}

func (s *AuthService) VerifyToken(idToken string) (*AuthUser, error) {
	ctx := context.Background()
	
	log.Printf("🔐 Verifying token (length: %d)", len(idToken))
	
	token, err := s.client.VerifyIDToken(ctx, idToken)
	if err != nil {
		log.Printf("❌ Token verification failed: %v", err)
		return nil, err
	}

	log.Printf("✅ Token verified for UID: %s", token.UID)

	// Get user info from Firebase
	userRecord, err := s.client.GetUser(ctx, token.UID)
	if err != nil {
		log.Printf("❌ Failed to get user info: %v", err)
		return nil, err
	}

	log.Printf("✅ User found: %s (%s)", userRecord.Email, userRecord.UID)

	user := &AuthUser{
		UID:         userRecord.UID,
		Email:       userRecord.Email,
		DisplayName: userRecord.DisplayName,
		PhotoURL:    userRecord.PhotoURL,
	}

	return user, nil
}

func (s *AuthService) GetUserByUID(uid string) (*AuthUser, error) {
	ctx := context.Background()
	
	userRecord, err := s.client.GetUser(ctx, uid)
	if err != nil {
		return nil, err
	}

	user := &AuthUser{
		UID:         userRecord.UID,
		Email:       userRecord.Email,
		DisplayName: userRecord.DisplayName,
		PhotoURL:    userRecord.PhotoURL,
	}

	return user, nil
}

func (s *AuthService) CreateCustomToken(uid string, claims map[string]interface{}) (string, error) {
	ctx := context.Background()
	return s.client.CustomToken(ctx, uid)
}

// Helper function to marshal auth user to JSON
func (u *AuthUser) ToJSON() string {
	data, _ := json.Marshal(u)
	return string(data)
}