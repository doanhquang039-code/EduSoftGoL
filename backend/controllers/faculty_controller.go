package controllers

import (
	"net/http"

	"EduSoft/database"
	"EduSoft/models"

	"github.com/gin-gonic/gin"
)

func ListFaculties(c *gin.Context) {
	var items []models.Faculty
	q := database.DB.Model(&models.Faculty{})
	if schoolID := c.Query("school_id"); schoolID != "" {
		q = q.Where("school_id = ?", schoolID)
	}
	if err := q.Order("id ASC").Find(&items).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to list faculties"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": items})
}

func GetFaculty(c *gin.Context) {
	var item models.Faculty
	if err := database.DB.First(&item, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Faculty not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": item})
}

func CreateFaculty(c *gin.Context) {
	var input models.Faculty
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.SchoolID == 0 || input.Name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "school_id and name are required"})
		return
	}
	if err := database.DB.Create(&input).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create faculty"})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Faculty created", "data": input})
}

func UpdateFaculty(c *gin.Context) {
	var item models.Faculty
	if err := database.DB.First(&item, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Faculty not found"})
		return
	}
	var input struct {
		Name            *string `json:"name"`
		Description     *string `json:"description"`
		HeadOfFacultyID *uint   `json:"head_of_faculty_id"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.Name != nil {
		item.Name = *input.Name
	}
	if input.Description != nil {
		item.Description = *input.Description
	}
	if input.HeadOfFacultyID != nil {
		item.HeadOfFacultyID = input.HeadOfFacultyID
	}
	if err := database.DB.Save(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update faculty"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Faculty updated", "data": item})
}

func DeleteFaculty(c *gin.Context) {
	var item models.Faculty
	if err := database.DB.First(&item, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Faculty not found"})
		return
	}
	if err := database.DB.Delete(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete faculty"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Faculty deleted"})
}
