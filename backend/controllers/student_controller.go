package controllers

import (
	"EduSoft/database"
	"EduSoft/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

// GetMyScores fetches scores for the logged-in student
func GetMyScores(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var student models.StudentProfile
	if err := database.DB.Where("user_id = ?", userID).First(&student).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Student profile not found. Are you a student?"})
		return
	}

	var scores []models.ExamScore
	database.DB.Where("student_profile_id = ?", student.ID).Find(&scores)

	c.JSON(http.StatusOK, gin.H{"scores": scores})
}

// GetMySchedule fetches schedule
func GetMySchedule(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"schedule": []map[string]interface{}{
			{"title": "Toán Đại Số - Thi Thử", "date": "2026-08-15 08:00:00", "room": "A101"},
			{"title": "Kỹ Năng Giao Tiếp", "date": "2026-08-16 13:00:00", "room": "B205"},
		},
	})
}
