package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// Note model - Compatible avec le frontend TypeScript
type Note struct {
	NoteID       *uuid.UUID `json:"noteId" gorm:"type:char(36);primary_key;default:(UUID())"`
	Name         string     `json:"name" gorm:"not null"`
	Content      string     `json:"content" gorm:"type:longtext"`
	Type         string     `json:"type" gorm:"default:'text'"`
	ParentNoteID *uuid.UUID `json:"parentNoteId" gorm:"type:char(36);index"`
	UserID       *uuid.UUID `json:"userId" gorm:"type:char(36);index"`
	CreatedAt    time.Time  `json:"createdAt"`
	UpdatedAt    time.Time  `json:"updatedAt"`
}

// BeforeCreate hook pour générer l'UUID
func (note *Note) BeforeCreate(tx *gorm.DB) error {
	if note.NoteID == nil {
		id := uuid.New()
		note.NoteID = &id
	}
	return nil
}

// List model - Pour les listes Kanban
type List struct {
	ListID      *uuid.UUID `json:"listId" gorm:"type:char(36);primary_key;default:(UUID())"`
	Name        string     `json:"name" gorm:"not null"`
	Description string     `json:"description"`
	NoteID      *uuid.UUID `json:"noteId" gorm:"type:char(36);index"`
	UserID      *uuid.UUID `json:"userId" gorm:"type:char(36);index"`
	CreatedAt   time.Time  `json:"createdAt"`
	UpdatedAt   time.Time  `json:"updatedAt"`
}

func (list *List) BeforeCreate(tx *gorm.DB) error {
	if list.ListID == nil {
		id := uuid.New()
		list.ListID = &id
	}
	return nil
}

// Task model - Pour les tâches dans les listes
type Task struct {
	TaskID      *uuid.UUID `json:"taskId" gorm:"type:char(36);primary_key;default:(UUID())"`
	Title       string     `json:"title" gorm:"not null"`
	Description string     `json:"description"`
	Completed   bool       `json:"completed" gorm:"default:false"`
	Priority    *int       `json:"priority" gorm:"default:0"`
	DueDate     *time.Time `json:"dueDate"`
	ListID      *uuid.UUID `json:"listId" gorm:"type:char(36);index"`
	UserID      *uuid.UUID `json:"userId" gorm:"type:char(36);index"`
	CreatedAt   time.Time  `json:"createdAt"`
	UpdatedAt   time.Time  `json:"updatedAt"`
}

func (task *Task) BeforeCreate(tx *gorm.DB) error {
	if task.TaskID == nil {
		id := uuid.New()
		task.TaskID = &id
	}
	return nil
}

// User model - Pour la gestion des utilisateurs
type User struct {
	UserID      *uuid.UUID `json:"userId" gorm:"type:char(36);primary_key;default:(UUID())"`
	FirebaseUID string     `json:"firebaseUid" gorm:"unique;not null"`
	Email       string     `json:"email" gorm:"unique;not null"`
	DisplayName string     `json:"displayName"`
	PhotoURL    string     `json:"photoUrl"`
	Preferences string     `json:"preferences" gorm:"type:json"`
	CreatedAt   time.Time  `json:"createdAt"`
	UpdatedAt   time.Time  `json:"updatedAt"`
}

func (user *User) BeforeCreate(tx *gorm.DB) error {
	if user.UserID == nil {
		id := uuid.New()
		user.UserID = &id
	}
	return nil
}

// FileUpload model - Pour les fichiers téléversés
type FileUpload struct {
	FileID       *uuid.UUID `json:"fileId" gorm:"type:char(36);primary_key;default:(UUID())"`
	OriginalName string     `json:"originalName" gorm:"not null"`
	StoredName   string     `json:"storedName" gorm:"not null"`
	FilePath     string     `json:"filePath" gorm:"not null"`
	FileSize     int64      `json:"fileSize"`
	MimeType     string     `json:"mimeType"`
	NoteID       *uuid.UUID `json:"noteId" gorm:"type:char(36);index"`
	UserID       *uuid.UUID `json:"userId" gorm:"type:char(36);index;not null"`
	CreatedAt    time.Time  `json:"createdAt"`
	UpdatedAt    time.Time  `json:"updatedAt"`
}

func (file *FileUpload) BeforeCreate(tx *gorm.DB) error {
	if file.FileID == nil {
		id := uuid.New()
		file.FileID = &id
	}
	return nil
}

// CalendarEvent model - Pour les événements Google Calendar liés aux notes
type CalendarEvent struct {
	EventID         *uuid.UUID `json:"eventId" gorm:"type:char(36);primary_key;default:(UUID())"`
	GoogleEventID   string     `json:"googleEventId" gorm:"not null;index"` // ID de l'événement Google Calendar
	Summary         string     `json:"summary" gorm:"not null"`
	Description     string     `json:"description" gorm:"type:text"`
	StartDateTime   *time.Time `json:"startDateTime"`
	EndDateTime     *time.Time `json:"endDateTime"`
	Location        string     `json:"location"`
	HtmlLink        string     `json:"htmlLink"`
	NoteID          *uuid.UUID `json:"noteId" gorm:"type:char(36);index"` // Lien vers la note
	UserID          *uuid.UUID `json:"userId" gorm:"type:char(36);index;not null"`
	CreatedAt       time.Time  `json:"createdAt"`
	UpdatedAt       time.Time  `json:"updatedAt"`
}

func (event *CalendarEvent) BeforeCreate(tx *gorm.DB) error {
	if event.EventID == nil {
		id := uuid.New()
		event.EventID = &id
	}
	return nil
}

// DTOs pour les requêtes API

type NoteInput struct {
	Name         string     `json:"name" binding:"required"`
	Content      string     `json:"content"`
	Type         string     `json:"type"`
	ParentNoteID *uuid.UUID `json:"parentNoteId"`
}

type ListInput struct {
	Name        string     `json:"name" binding:"required"`
	Description string     `json:"description"`
	NoteID      *uuid.UUID `json:"noteId"`
}

type TaskInput struct {
	Title       string     `json:"title" binding:"required"`
	Description string     `json:"description"`
	Completed   bool       `json:"completed"`
	Priority    *int       `json:"priority"`
	DueDate     *time.Time `json:"dueDate"`
	ListID      *uuid.UUID `json:"listId"`
}

type UserInput struct {
	DisplayName string `json:"displayName"`
	PhotoURL    string `json:"photoUrl"`
	Preferences string `json:"preferences"`
}

type CalendarEventInput struct {
	GoogleEventID string     `json:"googleEventId" binding:"required"`
	Summary       string     `json:"summary" binding:"required"`
	Description   string     `json:"description"`
	StartDateTime *time.Time `json:"startDateTime"`
	EndDateTime   *time.Time `json:"endDateTime"`
	Location      string     `json:"location"`
	HtmlLink      string     `json:"htmlLink"`
	NoteID        *uuid.UUID `json:"noteId"`
}