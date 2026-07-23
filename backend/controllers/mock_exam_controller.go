package controllers

import (
	"net/http"
	"time"

	"EduSoft/database"
	"EduSoft/middleware"
	"EduSoft/models"

	"github.com/gin-gonic/gin"
)

func ListMockExams(c *gin.Context) {
	var items []models.MockExam
	q := database.DB.Model(&models.MockExam{})
	if schoolID := c.Query("school_id"); schoolID != "" {
		q = q.Where("school_id = ?", schoolID)
	}
	if level := c.Query("education_level"); level != "" {
		q = q.Where("education_level = ?", level)
	}
	if status := c.Query("status"); status != "" {
		q = q.Where("status = ?", status)
	}
	if err := q.Order("id DESC").Find(&items).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to list mock exams"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": items})
}

func GetMockExam(c *gin.Context) {
	var item models.MockExam
	if err := database.DB.First(&item, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Mock exam not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": item})
}

func CreateMockExam(c *gin.Context) {
	var input struct {
		SchoolID        uint    `json:"school_id"`
		SubjectID       *uint   `json:"subject_id"`
		Title           string  `json:"title"`
		Code            string  `json:"code"`
		EducationLevel  string  `json:"education_level"`
		DurationMinutes int     `json:"duration_minutes"`
		TotalQuestions  int     `json:"total_questions"`
		MaxScore        float64 `json:"max_score"`
		Description     string  `json:"description"`
		Status          string  `json:"status"`
		ExamDate        *string `json:"exam_date"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.SchoolID == 0 || input.Title == "" || input.Code == "" || input.EducationLevel == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "school_id, title, code and education_level are required"})
		return
	}

	item := models.MockExam{
		SchoolID:        input.SchoolID,
		SubjectID:       input.SubjectID,
		Title:           input.Title,
		Code:            input.Code,
		EducationLevel:  input.EducationLevel,
		DurationMinutes: input.DurationMinutes,
		TotalQuestions:  input.TotalQuestions,
		MaxScore:        input.MaxScore,
		Description:     input.Description,
		Status:          input.Status,
	}
	if item.DurationMinutes == 0 {
		item.DurationMinutes = 90
	}
	if item.MaxScore == 0 {
		item.MaxScore = 10
	}
	if item.Status == "" {
		item.Status = "Draft"
	}
	if userID, ok := middleware.GetUserID(c); ok {
		item.CreatedBy = &userID
	}
	if input.ExamDate != nil && *input.ExamDate != "" {
		if t, err := time.Parse("2006-01-02", *input.ExamDate); err == nil {
			item.ExamDate = &t
		}
	}

	if err := database.DB.Create(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create mock exam"})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Mock exam created", "data": item})
}

func UpdateMockExam(c *gin.Context) {
	var item models.MockExam
	if err := database.DB.First(&item, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Mock exam not found"})
		return
	}
	var input struct {
		Title           *string  `json:"title"`
		Code            *string  `json:"code"`
		EducationLevel  *string  `json:"education_level"`
		DurationMinutes *int     `json:"duration_minutes"`
		TotalQuestions  *int     `json:"total_questions"`
		MaxScore        *float64 `json:"max_score"`
		Description     *string  `json:"description"`
		Status          *string  `json:"status"`
		ExamDate        *string  `json:"exam_date"`
		SubjectID       *uint    `json:"subject_id"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.Title != nil {
		item.Title = *input.Title
	}
	if input.Code != nil {
		item.Code = *input.Code
	}
	if input.EducationLevel != nil {
		item.EducationLevel = *input.EducationLevel
	}
	if input.DurationMinutes != nil {
		item.DurationMinutes = *input.DurationMinutes
	}
	if input.TotalQuestions != nil {
		item.TotalQuestions = *input.TotalQuestions
	}
	if input.MaxScore != nil {
		item.MaxScore = *input.MaxScore
	}
	if input.Description != nil {
		item.Description = *input.Description
	}
	if input.Status != nil {
		item.Status = *input.Status
	}
	if input.SubjectID != nil {
		item.SubjectID = input.SubjectID
	}
	if input.ExamDate != nil {
		if *input.ExamDate == "" {
			item.ExamDate = nil
		} else if t, err := time.Parse("2006-01-02", *input.ExamDate); err == nil {
			item.ExamDate = &t
		}
	}
	if err := database.DB.Save(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update mock exam"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Mock exam updated", "data": item})
}

func DeleteMockExam(c *gin.Context) {
	var item models.MockExam
	if err := database.DB.First(&item, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Mock exam not found"})
		return
	}
	if err := database.DB.Delete(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete mock exam"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Mock exam deleted"})
}
