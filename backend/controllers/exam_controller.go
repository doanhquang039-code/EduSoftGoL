package controllers

import (
	"net/http"

	"EduSoft/database"
	"EduSoft/models"

	"github.com/gin-gonic/gin"
)

// GetStudentExamHistory returns all exam scores for a specific student profile
func GetStudentExamHistory(c *gin.Context) {
	studentProfileID := c.Param("student_id")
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

	// Query to calculate average score per subject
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
