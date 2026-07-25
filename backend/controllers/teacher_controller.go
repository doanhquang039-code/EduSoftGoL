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
