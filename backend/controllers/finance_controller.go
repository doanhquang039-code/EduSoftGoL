package controllers

import (
	"EduSoft/database"
	"EduSoft/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

// GetMyTuitions returns tuitions for the logged in student
func GetMyTuitions(c *gin.Context) {
	student, exists := c.Get("student_profile")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Only students can view their tuitions"})
		return
	}

	sp := student.(models.StudentProfile)
	var tuitions []models.TuitionFee
	database.DB.Where("student_profile_id = ?", sp.ID).Find(&tuitions)

	c.JSON(http.StatusOK, gin.H{"tuitions": tuitions})
}

// PayTuition simulates a payment
func PayTuition(c *gin.Context) {
	tuitionID := c.Param("id")

	student, exists := c.Get("student_profile")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Only students can pay tuitions"})
		return
	}
	sp := student.(models.StudentProfile)

	var tuition models.TuitionFee
	if err := database.DB.Where("id = ? AND student_profile_id = ?", tuitionID, sp.ID).First(&tuition).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Tuition not found"})
		return
	}

	if tuition.Status == "Paid" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tuition is already paid"})
		return
	}

	tuition.Status = "Paid"
	database.DB.Save(&tuition)

	c.JSON(http.StatusOK, gin.H{"message": "Payment successful", "tuition": tuition})
}
