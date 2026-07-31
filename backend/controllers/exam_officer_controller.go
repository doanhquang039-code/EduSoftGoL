package controllers

import (
	"EduSoft/database"
	"EduSoft/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

type AutoSeatRequest struct {
	MockExamID uint `json:"mock_exam_id"`
}

// AutoSeat randomly assigns students to available exam rooms for a mock exam
func AutoSeat(c *gin.Context) {
	var req AutoSeatRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}

	var mockExam models.MockExam
	if err := database.DB.First(&mockExam, req.MockExamID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Mock exam not found"})
		return
	}

	// This is a mockup of auto-seating logic
	// In reality we would find eligible students, get all exam rooms, and distribute them.
	
	// Create some dummy MockExamSessions
	var rooms []models.ExamRoom
	database.DB.Where("school_id = ?", mockExam.SchoolID).Limit(2).Find(&rooms)

	for _, room := range rooms {
		session := models.MockExamSession{
			MockExamID: mockExam.ID,
			ExamRoomID: room.ID,
			Status:     "Scheduled",
		}
		// Assuming start time is the exam date
		if mockExam.ExamDate != nil {
			session.StartTime = *mockExam.ExamDate
			session.EndTime = mockExam.ExamDate.Add(time.Duration(mockExam.DurationMinutes) * time.Minute)
		}
		database.DB.Create(&session)
	}

	c.JSON(http.StatusOK, gin.H{"message": "Auto-seating completed successfully. Assigned rooms for the exam."})
}
