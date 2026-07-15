package controllers

import (
	"net/http"
	"noted-backend/middleware"
	"noted-backend/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type ListController struct {
	db *gorm.DB
}

func NewListController(db *gorm.DB) *ListController {
	return &ListController{db: db}
}

// GET /api/lists/byNoteId/{noteId} - Récupérer les listes par ID de note
func (lc *ListController) GetListsByNoteID(c *gin.Context) {
	user, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	noteIdParam := c.Param("noteId")
	noteID, err := uuid.Parse(noteIdParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid note ID"})
		return
	}

	var lists []models.List
	result := lc.db.Where("note_id = ? AND user_id = ?", noteID, user.UID).Find(&lists)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	c.JSON(http.StatusOK, lists)
}

// POST /api/lists - Créer une nouvelle liste
func (lc *ListController) CreateList(c *gin.Context) {
	user, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	var input models.ListInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID, _ := uuid.Parse(user.UID)
	list := models.List{
		Name:        input.Name,
		Description: input.Description,
		NoteID:      input.NoteID,
		UserID:      &userID,
	}

	result := lc.db.Create(&list)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	c.JSON(http.StatusCreated, list)
}

// PUT /api/lists/{id} - Mettre à jour une liste
func (lc *ListController) UpdateList(c *gin.Context) {
	user, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	id := c.Param("id")
	listID, err := uuid.Parse(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid UUID"})
		return
	}

	var input models.ListInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var list models.List
	result := lc.db.Where("list_id = ? AND user_id = ?", listID, user.UID).First(&list)
	if result.Error != nil {
		if result.Error == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "List not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	// Update fields
	list.Name = input.Name
	list.Description = input.Description
	list.NoteID = input.NoteID

	result = lc.db.Save(&list)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	c.JSON(http.StatusOK, list)
}

// DELETE /api/lists/{id} - Supprimer une liste
func (lc *ListController) DeleteList(c *gin.Context) {
	user, exists := middleware.GetUser(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	id := c.Param("id")
	listID, err := uuid.Parse(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid UUID"})
		return
	}

	result := lc.db.Where("list_id = ? AND user_id = ?", listID, user.UID).Delete(&models.List{})
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "List not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "List deleted successfully"})
}