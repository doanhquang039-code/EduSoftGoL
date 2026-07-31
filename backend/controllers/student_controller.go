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

// GetMockExamDetails fetches mock exam details and sample questions
func GetMockExamDetails(c *gin.Context) {
	examID := c.Param("id")
	var exam models.MockExam
	if err := database.DB.First(&exam, examID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Exam not found"})
		return
	}

	// Generate some dummy questions for demonstration
	questions := []map[string]interface{}{
		{
			"id": 1,
			"text": "Đâu là tên viết tắt của Tổ chức Y tế Thế giới?",
			"options": []string{"WTO", "WHO", "UNICEF", "UNESCO"},
		},
		{
			"id": 2,
			"text": "1 + 1 = ?",
			"options": []string{"1", "2", "3", "4"},
		},
		{
			"id": 3,
			"text": "Thủ đô của Việt Nam là?",
			"options": []string{"Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Huế"},
		},
	}

	c.JSON(http.StatusOK, gin.H{
		"exam":      exam,
		"questions": questions,
	})
}

// SubmitMockExam handles mock exam submission
func SubmitMockExam(c *gin.Context) {
	// In a real app, we would validate answers against a database of correct answers
	// and record the score in the exam_scores table.
	// For this prototype, we'll just return a random high score.
	c.JSON(http.StatusOK, gin.H{
		"message": "Nộp bài thành công!",
		"score":   8.5,
		"total":   10.0,
	})
}
