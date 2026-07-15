package routes

import (
	"net/http"
	"noted-backend/config"
	"noted-backend/controllers"
	"noted-backend/middleware"
	"noted-backend/services"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func Setup(router *gin.Engine, db *gorm.DB, cfg *config.Config) {
	// Initialize services
	authService := services.NewAuthService(cfg)

	// Initialize controllers
	noteController := controllers.NewNoteController(db)
	listController := controllers.NewListController(db)
	taskController := controllers.NewTaskController(db)
	authController := controllers.NewAuthController(db, authService)
	userController := controllers.NewUserController(db)
	uploadController := controllers.NewUploadController(db)
	calendarController := controllers.NewCalendarController(db)

	// Apply CORS middleware
	router.Use(middleware.CORS(cfg))

	// Health check endpoint
	router.GET("/api/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":  "ok",
			"message": "Noted Backend API is running",
		})
	})

	// Auth routes (no auth required)
	authRoutes := router.Group("/api/auth")
	{
		authRoutes.POST("/verify", authController.VerifyToken)
		authRoutes.POST("/logout", authController.Logout)
	}

	// Protected routes (Firebase auth required)
	api := router.Group("/api")
	api.Use(middleware.FirebaseAuth(authService))
	{
		// Notes routes
		noteRoutes := api.Group("/note")
		{
			noteRoutes.GET("", noteController.GetNotes)
			noteRoutes.GET("/parent", noteController.GetChildNotes)
			noteRoutes.GET("/:id", noteController.GetNoteByID)
			noteRoutes.POST("", noteController.CreateNote)
			noteRoutes.PUT("/:id", noteController.UpdateNote)
			noteRoutes.DELETE("/:id", noteController.DeleteNote)
		}

		// Lists routes
		listRoutes := api.Group("/lists")
		{
			listRoutes.GET("/byNoteId/:noteId", listController.GetListsByNoteID)
			listRoutes.POST("", listController.CreateList)
			listRoutes.PUT("/:id", listController.UpdateList)
			listRoutes.DELETE("/:id", listController.DeleteList)
		}

		// Tasks routes
		taskRoutes := api.Group("/tasks")
		{
			taskRoutes.GET("/byListId/:listId", taskController.GetTasksByListID)
			taskRoutes.POST("", taskController.CreateTask)
			taskRoutes.PUT("/:id", taskController.UpdateTask)
			taskRoutes.DELETE("/:id", taskController.DeleteTask)
		}

		// User routes
		userRoutes := api.Group("/user")
		{
			userRoutes.GET("/profile", userController.GetProfile)
			userRoutes.PUT("/profile", userController.UpdateProfile)
			userRoutes.GET("/preferences", userController.GetPreferences)
			userRoutes.PUT("/preferences", userController.UpdatePreferences)
		}

		// Auth routes requiring authentication
		authProtectedRoutes := api.Group("/auth")
		{
			authProtectedRoutes.POST("/refresh", authController.RefreshToken)
		}

		// Upload routes
		uploadRoutes := api.Group("/upload")
		{
			uploadRoutes.POST("", uploadController.UploadFile)
			uploadRoutes.GET("/user", uploadController.GetUserFiles)
			uploadRoutes.GET("/note/:noteId", uploadController.GetFilesByNoteID)
			uploadRoutes.GET("/view/:id", uploadController.ViewFile)
			uploadRoutes.GET("/:id", uploadController.DownloadFile)
			uploadRoutes.DELETE("/:id", uploadController.DeleteFile)
		}

		// Calendar routes
		calendarRoutes := api.Group("/calendar")
		{
			calendarRoutes.POST("/link", calendarController.LinkEventToNote)
			calendarRoutes.PUT("/unlink/:eventId", calendarController.UnlinkEventFromNote)
			calendarRoutes.GET("/note/:noteId", calendarController.GetEventsByNoteID)
			calendarRoutes.GET("/user", calendarController.GetEventsByUserID)
			calendarRoutes.GET("/google/:googleEventId", calendarController.GetEventByGoogleID)
			calendarRoutes.DELETE("/:eventId", calendarController.DeleteEvent)
		}
	}
}