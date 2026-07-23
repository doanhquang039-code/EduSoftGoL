package controllers

import (
	"net/http"
	"strconv"

	"EduSoft/database"
	"EduSoft/middleware"
	"EduSoft/models"

	"github.com/gin-gonic/gin"
)

// GetStudentExamHistory returns exam scores for a student profile.
// Students may only view their own profile; Teacher/Admin may view any.
func GetStudentExamHistory(c *gin.Context) {
	studentProfileID := c.Param("student_id")
	role, _ := middleware.GetRole(c)
	userID, _ := middleware.GetUserID(c)

	if role == "Student" {
		var profile models.StudentProfile
		if err := database.DB.Where("user_id = ?", userID).First(&profile).Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{"error": "Student profile not found"})
			return
		}
		requestedID, err := strconv.ParseUint(studentProfileID, 10, 64)
		if err != nil || uint(requestedID) != profile.ID {
			c.JSON(http.StatusForbidden, gin.H{"error": "You can only view your own exam history"})
			return
		}
	}

	if role == "Parent" {
		var child models.StudentProfile
		if err := database.DB.Where("id = ? AND parent_user_id = ?", studentProfileID, userID).First(&child).Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{"error": "You can only view linked students' exam history"})
			return
		}
	}

	var scores []models.ExamScore
	if err := database.DB.Where("student_profile_id = ?", studentProfileID).Order("exam_year ASC").Find(&scores).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch exam history"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": scores})
}

// GetSubjectAnalytics returns the average score for subjects grouped by exam type
func GetSubjectAnalytics(c *gin.Context) {
	type Result struct {
		Subject      string  `json:"subject"`
		AverageScore float64 `json:"average_score"`
		TotalExams   int     `json:"total_exams"`
	}
	var results []Result

	query := `
		SELECT subject, AVG(score) as average_score, COUNT(*) as total_exams 
		FROM exam_scores 
		GROUP BY subject 
		ORDER BY average_score DESC
	`

	if err := database.DB.Raw(query).Scan(&results).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate analytics"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": results})
}
