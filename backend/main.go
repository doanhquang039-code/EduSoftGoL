package main

import (
	"log"

	"EduSoft/api"
	"EduSoft/controllers"
	"EduSoft/database"
	"EduSoft/middleware"
	"EduSoft/services"
	"EduSoft/utils"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"github.com/markbates/goth"
	"github.com/markbates/goth/gothic"
	"github.com/markbates/goth/providers/github"
	"github.com/markbates/goth/providers/google"
	"github.com/markbates/goth/providers/linkedin"
	"github.com/gorilla/sessions"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found")
	}

	database.ConnectDB()
	utils.SeedProvincesAndDistricts()

	// Initialize gothic store properly using loaded ENV variables
	store := sessions.NewCookieStore([]byte(os.Getenv("SESSION_SECRET")))
	store.MaxAge(86400 * 30) // 30 days
	store.Options.Path = "/"
	store.Options.HttpOnly = true
	store.Options.Secure = false // Set to true if using HTTPS
	gothic.Store = store

	log.Println("Skipping GORM AutoMigrate. Database migrations are managed by Flyway (see db/migration/ folder).")

	// Initialize Chat Hub
	services.InitChatHub()

	// Setup Routes

	goth.UseProviders(
		google.New(os.Getenv("GOOGLE_KEY"), os.Getenv("GOOGLE_SECRET"), "http://localhost:8080/api/auth/google/callback"),
		github.New(os.Getenv("GITHUB_KEY"), os.Getenv("GITHUB_SECRET"), "http://localhost:8080/api/auth/github/callback"),
		linkedin.New(os.Getenv("LINKEDIN_KEY"), os.Getenv("LINKEDIN_SECRET"), "http://localhost:8080/api/auth/linkedin/callback"),
	)

	r := gin.Default()

	apiGroup := r.Group("/api")
	{
		apiGroup.GET("/ping", func(c *gin.Context) {
			c.JSON(200, gin.H{"message": "pong"})
		})

		authGroup := apiGroup.Group("/auth")
		{
			authGroup.POST("/register", api.Register)
			authGroup.POST("/login", api.Login)
			authGroup.POST("/request-teacher", api.RequestTeacherAccount)
			authGroup.POST("/forgot-password", api.ForgotPassword)
			authGroup.POST("/reset-password", api.ResetPassword)
			authGroup.GET("/verify-email", api.VerifyEmail)
			authGroup.GET("/:provider", api.OauthBegin)
			authGroup.GET("/:provider/callback", api.OauthCallback)
			authGroup.GET("/me", middleware.AuthRequired(), api.Me)
			authGroup.POST("/complete-profile", middleware.AuthRequired(), api.CompleteProfile)
			authGroup.POST("/change-password", middleware.AuthRequired(), api.ChangePassword)
		}

		adminGroup := apiGroup.Group("/admin")
		adminGroup.Use(middleware.AuthRequired(), middleware.RequirePermission("admin:mock"))
		{
			adminGroup.POST("/generate-mock", api.GenerateMockData)
		}

		protected := apiGroup.Group("/")
		protected.Use(middleware.AuthRequired())
		{
			// Student Features
			protected.GET("/student/scores", controllers.GetMyScores)
			protected.GET("/student/schedule", controllers.GetMySchedule)
			protected.GET("/student/mock-exams/:id", controllers.GetMockExamDetails)
			protected.POST("/student/mock-exams/submit", controllers.SubmitMockExam)

			// Teacher Features
			protected.GET("/teacher/classes", controllers.GetMyClasses)
			protected.GET("/teacher/classes/:id/students", controllers.GetClassStudents)
			protected.POST("/teacher/scores", controllers.EnterScores)

			// Chat Routes
			chat := apiGroup.Group("/chat")
			chat.Use(middleware.AuthRequired())
			{
				// WebSockets requires the token to be passed, which is supported by AuthRequired if it checks query params
				chat.GET("/ws", controllers.ServeWS)
				chat.GET("/history/:userId", controllers.GetChatHistory)
				chat.GET("/contacts", controllers.GetChatContacts)
			}

			// Admin / Officer Features
			protected.GET("/admin/analytics", controllers.GetDashboardAnalytics)
			protected.POST("/exams/auto-seat", controllers.AutoSeat)

			// Admin: Teacher Requests
			protected.GET("/admin/teacher-requests", controllers.ListTeacherRequests)
			protected.POST("/admin/teacher-requests/:id/approve", controllers.ApproveTeacherRequest)
			protected.POST("/admin/teacher-requests/:id/reject", controllers.RejectTeacherRequest)

			// User: Profile Update
			protected.PUT("/users/me", controllers.UpdateMyProfile)

			// Finance Features
			protected.GET("/student/tuitions", controllers.GetMyTuitions)
			protected.POST("/student/tuitions/:id/pay", controllers.PayTuition)
			
			// Notification Features
			protected.GET("/notifications", controllers.GetMyNotifications)
			protected.POST("/notifications/broadcast", controllers.BroadcastNotification)

			// AI Features
			protected.POST("/ai/chat", controllers.ChatAI)
            
			// Import/Export Features
			protected.POST("/admin/import/students", controllers.ImportStudents)
			protected.GET("/admin/export/students", controllers.ExportStudents)
		}

		userGroup := apiGroup.Group("/users")
		userGroup.Use(middleware.AuthRequired())
		{
			userGroup.GET("/", middleware.RequirePermission("users:read"), controllers.GetAllUsers)
			userGroup.GET("/:id", middleware.RequirePermission("users:read"), controllers.GetUserByID)
			userGroup.PUT("/:id", middleware.RequirePermission("users:write"), controllers.UpdateUser)
			userGroup.DELETE("/:id", middleware.RequirePermission("users:delete"), controllers.DeleteUser)
		}

		examGroup := apiGroup.Group("/exams")
		examGroup.Use(middleware.AuthRequired())
		{
			examGroup.GET("/scores/:student_id", middleware.RequirePermission("exams:read"), controllers.GetStudentExamHistory)
			examGroup.GET("/analytics", middleware.RequirePermission("exams:analytics"), controllers.GetSubjectAnalytics)
		}

		facultyGroup := apiGroup.Group("/faculties")
		facultyGroup.Use(middleware.AuthRequired())
		{
			facultyGroup.GET("/", middleware.RequirePermission("faculties:read"), controllers.ListFaculties)
			facultyGroup.GET("/:id", middleware.RequirePermission("faculties:read"), controllers.GetFaculty)
			facultyGroup.POST("/", middleware.RequirePermission("faculties:write"), controllers.CreateFaculty)
			facultyGroup.PUT("/:id", middleware.RequirePermission("faculties:write"), controllers.UpdateFaculty)
			facultyGroup.DELETE("/:id", middleware.RequirePermission("faculties:write"), controllers.DeleteFaculty)
		}

		classGroup := apiGroup.Group("/classes")
		classGroup.Use(middleware.AuthRequired())
		{
			classGroup.GET("/academic-years", middleware.RequirePermission("classes:read"), controllers.ListAcademicYears)
			classGroup.GET("/", middleware.RequirePermission("classes:read"), controllers.ListClasses)
			classGroup.GET("/:id", middleware.RequirePermission("classes:read"), controllers.GetClass)
			classGroup.POST("/", middleware.RequirePermission("classes:write"), controllers.CreateClass)
			classGroup.PUT("/:id", middleware.RequirePermission("classes:write"), controllers.UpdateClass)
			classGroup.DELETE("/:id", middleware.RequirePermission("classes:write"), controllers.DeleteClass)
		}

		examRoomGroup := apiGroup.Group("/exam-rooms")
		examRoomGroup.Use(middleware.AuthRequired())
		{
			examRoomGroup.GET("/", middleware.RequirePermission("exam_rooms:read"), controllers.ListExamRooms)
			examRoomGroup.GET("/:id", middleware.RequirePermission("exam_rooms:read"), controllers.GetExamRoom)
			examRoomGroup.POST("/", middleware.RequirePermission("exam_rooms:write"), controllers.CreateExamRoom)
			examRoomGroup.PUT("/:id", middleware.RequirePermission("exam_rooms:write"), controllers.UpdateExamRoom)
			examRoomGroup.DELETE("/:id", middleware.RequirePermission("exam_rooms:write"), controllers.DeleteExamRoom)
		}

		mockExamGroup := apiGroup.Group("/mock-exams")
		mockExamGroup.Use(middleware.AuthRequired())
		{
			mockExamGroup.GET("/", middleware.RequirePermission("mock_exams:read"), controllers.ListMockExams)
			mockExamGroup.GET("/:id", middleware.RequirePermission("mock_exams:read"), controllers.GetMockExam)
			mockExamGroup.POST("/", middleware.RequirePermission("mock_exams:write"), controllers.CreateMockExam)
			mockExamGroup.PUT("/:id", middleware.RequirePermission("mock_exams:write"), controllers.UpdateMockExam)
			mockExamGroup.DELETE("/:id", middleware.RequirePermission("mock_exams:write"), controllers.DeleteMockExam)
		}
	}

	r.Static("/assets", "../frontend/dist/assets")
	r.NoRoute(func(c *gin.Context) {
		c.File("../frontend/dist/index.html")
	})

	port := "8080"
	log.Printf("Server running on port %s", port)
	r.Run(":" + port)
}
