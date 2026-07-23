package controllers

import (
	"net/http"

	"EduSoft/database"
	"EduSoft/models"

	"github.com/gin-gonic/gin"
)

func ListExamRooms(c *gin.Context) {
	var items []models.ExamRoom
	q := database.DB.Model(&models.ExamRoom{})
	if schoolID := c.Query("school_id"); schoolID != "" {
		q = q.Where("school_id = ?", schoolID)
	}
	if err := q.Order("id ASC").Find(&items).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to list exam rooms"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": items})
}

func GetExamRoom(c *gin.Context) {
	var item models.ExamRoom
	if err := database.DB.First(&item, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Exam room not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": item})
}

func CreateExamRoom(c *gin.Context) {
	var input models.ExamRoom
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.SchoolID == 0 || input.Name == "" || input.Code == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "school_id, name and code are required"})
		return
	}
	if input.Capacity == 0 {
		input.Capacity = 30
	}
	if input.Status == "" {
		input.Status = "Available"
	}
	if err := database.DB.Create(&input).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create exam room"})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Exam room created", "data": input})
}

func UpdateExamRoom(c *gin.Context) {
	var item models.ExamRoom
	if err := database.DB.First(&item, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Exam room not found"})
		return
	}
	var input struct {
		Name         *string `json:"name"`
		Code         *string `json:"code"`
		Capacity     *int    `json:"capacity"`
		BuildingName *string `json:"building_name"`
		FloorLabel   *string `json:"floor_label"`
		Status       *string `json:"status"`
		Notes        *string `json:"notes"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.Name != nil {
		item.Name = *input.Name
	}
	if input.Code != nil {
		item.Code = *input.Code
	}
	if input.Capacity != nil {
		item.Capacity = *input.Capacity
	}
	if input.BuildingName != nil {
		item.BuildingName = *input.BuildingName
	}
	if input.FloorLabel != nil {
		item.FloorLabel = *input.FloorLabel
	}
	if input.Status != nil {
		item.Status = *input.Status
	}
	if input.Notes != nil {
		item.Notes = *input.Notes
	}
	if err := database.DB.Save(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update exam room"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Exam room updated", "data": item})
}

func DeleteExamRoom(c *gin.Context) {
	var item models.ExamRoom
	if err := database.DB.First(&item, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Exam room not found"})
		return
	}
	if err := database.DB.Delete(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete exam room"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Exam room deleted"})
}
