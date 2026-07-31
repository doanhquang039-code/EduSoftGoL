package controllers

import (
	"EduSoft/database"
	"EduSoft/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

func GetDashboardAnalytics(c *gin.Context) {
	var totalUsers int64
	var totalSchools int64
	var totalExams int64

	database.DB.Model(&models.User{}).Count(&totalUsers)
	database.DB.Model(&models.School{}).Count(&totalSchools)
	database.DB.Model(&models.MockExam{}).Count(&totalExams)

	// Thống kê phân loại Role
	var roleStats []struct {
		Role  string
		Count int
	}
	database.DB.Model(&models.User{}).Select("role, count(id) as count").Group("role").Scan(&roleStats)

	c.JSON(http.StatusOK, gin.H{
		"total_users":   totalUsers,
		"total_schools": totalSchools,
		"total_exams":   totalExams,
		"roles":         roleStats,
	})
}
