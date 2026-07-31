package controllers

import (
	"EduSoft/database"
	"EduSoft/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

// GetMyClasses fetches classes assigned to this teacher
func GetMyClasses(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var teacher models.TeacherProfile
	if err := database.DB.Where("user_id = ?", userID).First(&teacher).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Teacher profile not found"})
		return
	}

	var classes []models.ClassRoom
	database.DB.Where("form_teacher_id = ?", teacher.ID).Find(&classes)

	c.JSON(http.StatusOK, gin.H{"classes": classes})
}

// GetClassStudents fetches students in a specific class
func GetClassStudents(c *gin.Context) {
	classID := c.Param("id")

	// Ideally we'd verify the teacher owns this class
	var enrollments []models.Enrollment
	if err := database.DB.Preload("StudentProfile.User").Where("class_room_id = ? AND status = 'Active'", classID).Find(&enrollments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load students"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"enrollments": enrollments})
}

type ScoreInput struct {
	StudentID uint    `json:"student_id"`
	Subject   string  `json:"subject"`
	ExamType  string  `json:"exam_type"`
	ExamYear  int     `json:"exam_year"`
	Score     float64 `json:"score"`
}

// EnterScores allows a teacher to bulk update scores
func EnterScores(c *gin.Context) {
	var inputs []ScoreInput
	if err := c.ShouldBindJSON(&inputs); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	for _, input := range inputs {
		var score models.ExamScore
		// Try to find existing score
		result := database.DB.Where("student_profile_id = ? AND subject = ? AND exam_type = ? AND exam_year = ?", 
			input.StudentID, input.Subject, input.ExamType, input.ExamYear).First(&score)

		if result.Error == nil {
			// Update existing
			score.Score = input.Score
			database.DB.Save(&score)
		} else {
			// Create new
			newScore := models.ExamScore{
				StudentProfileID: input.StudentID,
				Subject:          input.Subject,
				ExamType:         input.ExamType,
				ExamYear:         input.ExamYear,
				Score:            input.Score,
			}
			database.DB.Create(&newScore)
		}
	}

	c.JSON(http.StatusOK, gin.H{"message": "Scores updated successfully"})
}
