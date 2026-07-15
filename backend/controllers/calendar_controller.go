package controllers

import (
	"log"
	"net/http"
	"noted-backend/middleware"
	"noted-backend/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type CalendarController struct {
	db *gorm.DB
}

func NewCalendarController(db *gorm.DB) *CalendarController {
	return &CalendarController{db: db}
}

// LinkEventToNote - Lie un événement Google Calendar à une note
func (cc *CalendarController) LinkEventToNote(c *gin.Context) {
	var input models.CalendarEventInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Récupérer l'utilisateur depuis le contexte (mis par le middleware Firebase)
	user, exists := middleware.GetUser(c)
	if !exists || user == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	// Get local user from Firebase UID
	var localUser models.User
	if err := cc.db.Where("firebase_uid = ?", user.UID).First(&localUser).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found in database"})
		return
	}

	// Vérifier si l'événement existe déjà pour cet utilisateur
	var existingEvent models.CalendarEvent
	result := cc.db.Where("google_event_id = ? AND user_id = ?", input.GoogleEventID, localUser.UserID).First(&existingEvent)
	
	if result.Error == nil {
		// L'événement existe, on met à jour le lien vers la note
		existingEvent.NoteID = input.NoteID
		existingEvent.Summary = input.Summary
		existingEvent.Description = input.Description
		existingEvent.StartDateTime = input.StartDateTime
		existingEvent.EndDateTime = input.EndDateTime
		existingEvent.Location = input.Location
		existingEvent.HtmlLink = input.HtmlLink

		if err := cc.db.Save(&existingEvent).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update event"})
			return
		}

		c.JSON(http.StatusOK, existingEvent)
		return
	}

	// Créer un nouvel événement
	event := models.CalendarEvent{
		GoogleEventID: input.GoogleEventID,
		Summary:       input.Summary,
		Description:   input.Description,
		StartDateTime: input.StartDateTime,
		EndDateTime:   input.EndDateTime,
		Location:      input.Location,
		HtmlLink:      input.HtmlLink,
		NoteID:        input.NoteID,
		UserID:        localUser.UserID,
	}

	if err := cc.db.Create(&event).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create event"})
		return
	}

	c.JSON(http.StatusCreated, event)
}

// UnlinkEventFromNote - Délie un événement d'une note
func (cc *CalendarController) UnlinkEventFromNote(c *gin.Context) {
	eventID := c.Param("eventId")
	
	user, exists := middleware.GetUser(c)
	if !exists || user == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	// Get local user from Firebase UID
	var localUser models.User
	if err := cc.db.Where("firebase_uid = ?", user.UID).First(&localUser).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found in database"})
		return
	}

	eventUUID, err := uuid.Parse(eventID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event ID"})
		return
	}

	// Mettre à jour l'événement pour supprimer le lien vers la note
	result := cc.db.Model(&models.CalendarEvent{}).
		Where("event_id = ? AND user_id = ?", eventUUID, localUser.UserID).
		Update("note_id", nil)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to unlink event"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Event unlinked from note"})
}

// GetEventsByNoteID - Récupère tous les événements liés à une note
func (cc *CalendarController) GetEventsByNoteID(c *gin.Context) {
	noteID := c.Param("noteId")
	
	user, exists := middleware.GetUser(c)
	if !exists || user == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	// Get local user from Firebase UID
	var localUser models.User
	if err := cc.db.Where("firebase_uid = ?", user.UID).First(&localUser).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found in database"})
		return
	}

	noteUUID, err := uuid.Parse(noteID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid note ID"})
		return
	}

	var events []models.CalendarEvent
	if err := cc.db.Where("note_id = ? AND user_id = ?", noteUUID, localUser.UserID).
		Order("start_date_time ASC").
		Find(&events).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch events"})
		return
	}

	c.JSON(http.StatusOK, events)
}

// GetEventsByUserID - Récupère tous les événements de l'utilisateur
func (cc *CalendarController) GetEventsByUserID(c *gin.Context) {
	user, exists := middleware.GetUser(c)
	if !exists || user == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	// Get local user from Firebase UID
	var localUser models.User
	if err := cc.db.Where("firebase_uid = ?", user.UID).First(&localUser).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found in database"})
		return
	}

	var events []models.CalendarEvent
	if err := cc.db.Where("user_id = ?", localUser.UserID).
		Order("start_date_time ASC").
		Find(&events).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch events"})
		return
	}

	c.JSON(http.StatusOK, events)
}

// GetEventByGoogleID - Récupère un événement par son Google Event ID
func (cc *CalendarController) GetEventByGoogleID(c *gin.Context) {
	googleEventID := c.Param("googleEventId")
	
	log.Printf("📅 GetEventByGoogleID called for: %s", googleEventID)
	
	// Récupérer l'utilisateur depuis le contexte (mis par le middleware Firebase)
	user, exists := middleware.GetUser(c)
	if !exists || user == nil {
		log.Printf("❌ User not found in context")
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	log.Printf("✅ User from context: %s (%s)", user.Email, user.UID)

	// Get local user from Firebase UID
	var localUser models.User
	if err := cc.db.Where("firebase_uid = ?", user.UID).First(&localUser).Error; err != nil {
		log.Printf("❌ User not found in database for Firebase UID: %s", user.UID)
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found in database"})
		return
	}

	log.Printf("✅ Local user found: %s", localUser.UserID)

	var event models.CalendarEvent
	if err := cc.db.Where("google_event_id = ? AND user_id = ?", googleEventID, localUser.UserID).
		First(&event).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			log.Printf("ℹ️ Event not found: %s for user %s", googleEventID, localUser.UserID)
			c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
			return
		}
		log.Printf("❌ Database error: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error"})
		return
	}

	log.Printf("✅ Event found: %s", event.EventID)
	c.JSON(http.StatusOK, event)
}

// DeleteEvent - Supprime un événement de la base de données
func (cc *CalendarController) DeleteEvent(c *gin.Context) {
	eventID := c.Param("eventId")
	
	user, exists := middleware.GetUser(c)
	if !exists || user == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	// Get local user from Firebase UID
	var localUser models.User
	if err := cc.db.Where("firebase_uid = ?", user.UID).First(&localUser).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found in database"})
		return
	}

	eventUUID, err := uuid.Parse(eventID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event ID"})
		return
	}

	result := cc.db.Where("event_id = ? AND user_id = ?", eventUUID, localUser.UserID).
		Delete(&models.CalendarEvent{})

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete event"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Event deleted successfully"})
}
