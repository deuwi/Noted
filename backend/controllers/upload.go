package controllers

import (
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"noted-backend/middleware"
	"noted-backend/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type UploadController struct {
	db *gorm.DB
}

func NewUploadController(db *gorm.DB) *UploadController {
	return &UploadController{db: db}
}

// Allowed file extensions
var allowedExtensions = map[string]bool{
	// Images
	".jpg":  true,
	".jpeg": true,
	".png":  true,
	".gif":  true,
	".webp": true,
	".svg":  true,
	// Documents
	".pdf":  true,
	".doc":  true,
	".docx": true,
	".xls":  true,
	".xlsx": true,
	".ppt":  true,
	".pptx": true,
	".txt":  true,
	".md":   true,
	".csv":  true,
	// Archives
	".zip": true,
	".rar": true,
	".7z":  true,
}

// Helper function to get or create local user from Firebase UID
func (uc *UploadController) getOrCreateLocalUser(firebaseUID, email, displayName, photoURL string) (*models.User, error) {
	var localUser models.User
	
	// Try to find existing user
	err := uc.db.Where("firebase_uid = ?", firebaseUID).First(&localUser).Error
	
	if err == gorm.ErrRecordNotFound {
		// User doesn't exist, create it
		localUser = models.User{
			FirebaseUID: firebaseUID,
			Email:       email,
			DisplayName: displayName,
			PhotoURL:    photoURL,
			Preferences: "{}",
		}
		
		if err := uc.db.Create(&localUser).Error; err != nil {
			return nil, err
		}
		return &localUser, nil
	} else if err != nil {
		return nil, err
	}
	
	return &localUser, nil
}

// POST /api/upload - Téléverser un fichier
func (uc *UploadController) UploadFile(c *gin.Context) {
	user, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	// Get or create local user from Firebase UID
	localUser, err := uc.getOrCreateLocalUser(user.UID, user.Email, user.DisplayName, user.PhotoURL)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user"})
		return
	}

	// Parse multipart form
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded"})
		return
	}

	// Validate file size (max 10MB)
	maxSize := int64(10 * 1024 * 1024) // 10MB
	if file.Size > maxSize {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File size exceeds 10MB limit"})
		return
	}

	// Validate file extension
	ext := strings.ToLower(filepath.Ext(file.Filename))
	if !allowedExtensions[ext] {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File type not allowed"})
		return
	}

	// Generate unique filename
	uniqueFilename := fmt.Sprintf("%s_%d%s", uuid.New().String(), time.Now().Unix(), ext)

	// Create uploads directory if it doesn't exist
	uploadDir := "./uploads"
	if err := os.MkdirAll(uploadDir, os.ModePerm); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create upload directory"})
		return
	}

	// Full path for the file
	filePath := filepath.Join(uploadDir, uniqueFilename)

	// Save the file
	if err := c.SaveUploadedFile(file, filePath); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file"})
		return
	}

	// Optional: Get note ID from form data if file is attached to a note
	noteIDStr := c.PostForm("noteId")
	var noteID *uuid.UUID
	if noteIDStr != "" {
		parsedNoteID, err := uuid.Parse(noteIDStr)
		if err == nil {
			noteID = &parsedNoteID
		}
	}

	// Create file record in database
	fileRecord := models.FileUpload{
		OriginalName: file.Filename,
		StoredName:   uniqueFilename,
		FilePath:     filePath,
		FileSize:     file.Size,
		MimeType:     file.Header.Get("Content-Type"),
		NoteID:       noteID,
		UserID:       localUser.UserID,
	}

	if err := uc.db.Create(&fileRecord).Error; err != nil {
		// If database insert fails, delete the uploaded file
		os.Remove(filePath)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file record"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "File uploaded successfully",
		"file": gin.H{
			"id":           fileRecord.FileID,
			"originalName": fileRecord.OriginalName,
			"storedName":   fileRecord.StoredName,
			"size":         fileRecord.FileSize,
			"mimeType":     fileRecord.MimeType,
			"url":          fmt.Sprintf("/api/upload/%s", fileRecord.FileID),
			"createdAt":    fileRecord.CreatedAt,
		},
	})
}

// GET /api/upload/:id - Télécharger un fichier
func (uc *UploadController) DownloadFile(c *gin.Context) {
	user, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	// Get or create local user from Firebase UID
	localUser, err := uc.getOrCreateLocalUser(user.UID, user.Email, user.DisplayName, user.PhotoURL)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user"})
		return
	}

	fileID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file ID"})
		return
	}

	// Get file record
	var fileRecord models.FileUpload
	if err := uc.db.Where("file_id = ? AND user_id = ?", fileID, localUser.UserID).First(&fileRecord).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "File not found"})
		return
	}

	// Check if file exists
	if _, err := os.Stat(fileRecord.FilePath); os.IsNotExist(err) {
		c.JSON(http.StatusNotFound, gin.H{"error": "File not found on disk"})
		return
	}

	// Set headers for download
	c.Header("Content-Description", "File Transfer")
	c.Header("Content-Transfer-Encoding", "binary")
	c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=%s", fileRecord.OriginalName))
	c.Header("Content-Type", fileRecord.MimeType)

	// Serve the file
	c.File(fileRecord.FilePath)
}

// GET /api/upload/view/:id - Voir un fichier (pour images)
func (uc *UploadController) ViewFile(c *gin.Context) {
	user, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	// Get or create local user from Firebase UID
	localUser, err := uc.getOrCreateLocalUser(user.UID, user.Email, user.DisplayName, user.PhotoURL)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user"})
		return
	}

	fileID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file ID"})
		return
	}

	// Get file record
	var fileRecord models.FileUpload
	if err := uc.db.Where("file_id = ? AND user_id = ?", fileID, localUser.UserID).First(&fileRecord).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "File not found"})
		return
	}

	// Check if file exists
	if _, err := os.Stat(fileRecord.FilePath); os.IsNotExist(err) {
		c.JSON(http.StatusNotFound, gin.H{"error": "File not found on disk"})
		return
	}

	// Open file
	file, err := os.Open(fileRecord.FilePath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to open file"})
		return
	}
	defer file.Close()

	// Set content type for inline viewing
	c.Header("Content-Type", fileRecord.MimeType)
	c.Header("Content-Disposition", fmt.Sprintf("inline; filename=%s", fileRecord.OriginalName))

	// Copy file content to response
	io.Copy(c.Writer, file)
}

// DELETE /api/upload/:id - Supprimer un fichier
func (uc *UploadController) DeleteFile(c *gin.Context) {
	user, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	// Get or create local user from Firebase UID
	localUser, err := uc.getOrCreateLocalUser(user.UID, user.Email, user.DisplayName, user.PhotoURL)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user"})
		return
	}

	fileID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file ID"})
		return
	}

	// Get file record
	var fileRecord models.FileUpload
	if err := uc.db.Where("file_id = ? AND user_id = ?", fileID, localUser.UserID).First(&fileRecord).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "File not found"})
		return
	}

	// Delete file from disk
	if err := os.Remove(fileRecord.FilePath); err != nil && !os.IsNotExist(err) {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete file from disk"})
		return
	}

	// Delete record from database
	if err := uc.db.Delete(&fileRecord).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete file record"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "File deleted successfully"})
}

// GET /api/upload/note/:noteId - Lister les fichiers d'une note
func (uc *UploadController) GetFilesByNoteID(c *gin.Context) {
	user, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	// Get or create local user from Firebase UID
	localUser, err := uc.getOrCreateLocalUser(user.UID, user.Email, user.DisplayName, user.PhotoURL)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user"})
		return
	}

	noteID, err := uuid.Parse(c.Param("noteId"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid note ID"})
		return
	}

	var files []models.FileUpload
	if err := uc.db.Where("note_id = ? AND user_id = ?", noteID, localUser.UserID).Find(&files).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, files)
}

// GET /api/upload/user - Lister tous les fichiers de l'utilisateur
func (uc *UploadController) GetUserFiles(c *gin.Context) {
	user, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	// Get or create local user from Firebase UID
	localUser, err := uc.getOrCreateLocalUser(user.UID, user.Email, user.DisplayName, user.PhotoURL)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user"})
		return
	}

	var files []models.FileUpload
	if err := uc.db.Where("user_id = ?", localUser.UserID).Order("created_at DESC").Find(&files).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, files)
}
