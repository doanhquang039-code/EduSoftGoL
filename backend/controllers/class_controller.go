package controllers

import (
	"net/http"

	"EduSoft/database"
	"EduSoft/models"

	"github.com/gin-gonic/gin"
)

func ListClasses(c *gin.Context) {
	var items []models.ClassRoom
	q := database.DB.Model(&models.ClassRoom{})
	if schoolID := c.Query("school_id"); schoolID != "" {
		q = q.Where("school_id = ?", schoolID)
	}
	if err := q.Order("id ASC").Find(&items).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to list classes"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": items})
}

func GetClass(c *gin.Context) {
	var item models.ClassRoom
	if err := database.DB.First(&item, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Class not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": item})
}

func CreateClass(c *gin.Context) {
	var input models.ClassRoom
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.SchoolID == 0 || input.AcademicYearID == 0 || input.Name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "school_id, academic_year_id and name are required"})
		return
	}
	if input.MaxStudents == 0 {
		input.MaxStudents = 40
	}
	if err := database.DB.Create(&input).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create class"})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Class created", "data": input})
}

func UpdateClass(c *gin.Context) {
	var item models.ClassRoom
	if err := database.DB.First(&item, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Class not found"})
		return
	}
	var input struct {
		Name           *string `json:"name"`
		MaxStudents    *int    `json:"max_students"`
		FormTeacherID  *uint   `json:"form_teacher_id"`
		SubjectID      *uint   `json:"subject_id"`
		SemesterID     *uint   `json:"semester_id"`
		AcademicYearID *uint   `json:"academic_year_id"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.Name != nil {
		item.Name = *input.Name
	}
	if input.MaxStudents != nil {
		item.MaxStudents = *input.MaxStudents
	}
	if input.FormTeacherID != nil {
		item.FormTeacherID = input.FormTeacherID
	}
	if input.SubjectID != nil {
		item.SubjectID = input.SubjectID
	}
	if input.SemesterID != nil {
		item.SemesterID = input.SemesterID
	}
	if input.AcademicYearID != nil {
		item.AcademicYearID = *input.AcademicYearID
	}
	if err := database.DB.Save(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update class"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Class updated", "data": item})
}

func DeleteClass(c *gin.Context) {
	var item models.ClassRoom
	if err := database.DB.First(&item, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Class not found"})
		return
	}
	if err := database.DB.Delete(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete class"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Class deleted"})
}

func ListAcademicYears(c *gin.Context) {
	var items []models.AcademicYear
	q := database.DB.Model(&models.AcademicYear{})
	if schoolID := c.Query("school_id"); schoolID != "" {
		q = q.Where("school_id = ?", schoolID)
	}
	if err := q.Order("start_year DESC").Find(&items).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to list academic years"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": items})
}
