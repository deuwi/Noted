package controllers

import (
	"net/http"
	"noted-backend/middleware"
	"noted-backend/models"
	"noted-backend/services"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type NoteController struct {
	db *gorm.DB
}

func NewNoteController(db *gorm.DB) *NoteController {
	return &NoteController{db: db}
}

func (nc *NoteController) resolveUser(c *gin.Context) (*models.User, bool) {
	user, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return nil, false
	}

	localUser, err := services.GetOrCreateUser(nc.db, user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to resolve user"})
		return nil, false
	}

	return localUser, true
}

// GET /api/note - Récupérer toutes les notes
func (nc *NoteController) GetNotes(c *gin.Context) {
	localUser, ok := nc.resolveUser(c)
	if !ok {
		return
	}

	var notes []models.Note
	result := nc.db.Where("user_id = ?", localUser.UserID).Find(&notes)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	c.JSON(http.StatusOK, notes)
}

// GET /api/note/{id} - Récupérer une note par ID
func (nc *NoteController) GetNoteByID(c *gin.Context) {
	localUser, ok := nc.resolveUser(c)
	if !ok {
		return
	}

	id := c.Param("id")
	noteID, err := uuid.Parse(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid UUID"})
		return
	}

	var note models.Note
	result := nc.db.Where("note_id = ? AND user_id = ?", noteID, localUser.UserID).First(&note)
	if result.Error != nil {
		if result.Error == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "Note not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	c.JSON(http.StatusOK, note)
}

// POST /api/note - Créer une nouvelle note
func (nc *NoteController) CreateNote(c *gin.Context) {
	localUser, ok := nc.resolveUser(c)
	if !ok {
		return
	}

	var input models.NoteInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	note := models.Note{
		Name:         input.Name,
		Content:      input.Content,
		Type:         input.Type,
		ParentNoteID: input.ParentNoteID,
		UserID:       localUser.UserID,
	}

	if input.Type == "" {
		note.Type = "text"
	}

	result := nc.db.Create(&note)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	c.JSON(http.StatusCreated, note)
}

// PUT /api/note/{id} - Mettre à jour une note
func (nc *NoteController) UpdateNote(c *gin.Context) {
	localUser, ok := nc.resolveUser(c)
	if !ok {
		return
	}

	id := c.Param("id")
	noteID, err := uuid.Parse(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid UUID"})
		return
	}

	var input models.NoteInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var note models.Note
	result := nc.db.Where("note_id = ? AND user_id = ?", noteID, localUser.UserID).First(&note)
	if result.Error != nil {
		if result.Error == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "Note not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	// Update fields
	note.Name = input.Name
	note.Content = input.Content
	note.Type = input.Type
	note.ParentNoteID = input.ParentNoteID

	result = nc.db.Save(&note)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	c.JSON(http.StatusOK, note)
}

// DELETE /api/note/{id} - Supprimer une note
func (nc *NoteController) DeleteNote(c *gin.Context) {
	localUser, ok := nc.resolveUser(c)
	if !ok {
		return
	}

	id := c.Param("id")
	noteID, err := uuid.Parse(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid UUID"})
		return
	}

	result := nc.db.Where("note_id = ? AND user_id = ?", noteID, localUser.UserID).Delete(&models.Note{})
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Note not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Note deleted successfully"})
}

// GET /api/note/parent - Récupérer les notes parentes/enfants
func (nc *NoteController) GetChildNotes(c *gin.Context) {
	localUser, ok := nc.resolveUser(c)
	if !ok {
		return
	}

	var notes []models.Note
	result := nc.db.Where("user_id = ? AND parent_note_id IS NOT NULL", localUser.UserID).Find(&notes)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	c.JSON(http.StatusOK, notes)
}