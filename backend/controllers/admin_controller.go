package controllers

import (
	"EduSoft/database"
	"EduSoft/middleware"
	"EduSoft/models"
	"EduSoft/services"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

// ─── Teacher Requests (Admin) ─────────────────────────────────────────────────

func ListTeacherRequests(c *gin.Context) {
	var requests []models.TeacherRequest
	database.DB.Order("created_at desc").Find(&requests)
	c.JSON(http.StatusOK, gin.H{"requests": requests, "total": len(requests)})
}

func ApproveTeacherRequest(c *gin.Context) {
	id := c.Param("id")
	adminID, _ := middleware.GetUserID(c)

	var req models.TeacherRequest
	if err := database.DB.First(&req, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Request not found"})
		return
	}
	if req.Status != "Pending" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Request already processed"})
		return
	}

	// If request linked to an existing OAuth user, upgrade their role
	if req.UserID != nil {
		var user models.User
		if err := database.DB.First(&user, *req.UserID).Error; err == nil {
			user.Role = "Teacher"
			database.DB.Save(&user)
			services.AssignRole(user.ID, "Teacher")
		}
	}

	now := time.Now()
	req.Status = "Approved"
	req.ReviewedBy = &adminID
	req.ReviewedAt = &now
	database.DB.Save(&req)

	c.JSON(http.StatusOK, gin.H{"message": "Teacher request approved"})
}

func RejectTeacherRequest(c *gin.Context) {
	id := c.Param("id")
	adminID, _ := middleware.GetUserID(c)

	var req models.TeacherRequest
	if err := database.DB.First(&req, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Request not found"})
		return
	}

	now := time.Now()
	req.Status = "Rejected"
	req.ReviewedBy = &adminID
	req.ReviewedAt = &now
	database.DB.Save(&req)

	c.JSON(http.StatusOK, gin.H{"message": "Teacher request rejected"})
}

// ─── User Profile ─────────────────────────────────────────────────────────────

type UpdateProfileInput struct {
	FullName      string `json:"full_name"`
	Phone         string `json:"phone"`
	Gender        string `json:"gender"`
	AvatarURL     string `json:"avatar_url"`
	AddressDetail string `json:"address_detail"`
}

func UpdateMyProfile(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var input UpdateProfileInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := database.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	if input.FullName != "" {
		user.FullName = input.FullName
	}
	if input.Phone != "" {
		user.Phone = &input.Phone
	}
	if input.Gender != "" {
		user.Gender = &input.Gender
	}
	if input.AvatarURL != "" {
		user.AvatarURL = &input.AvatarURL
	}
	if input.AddressDetail != "" {
		user.AddressDetail = &input.AddressDetail
	}

	database.DB.Save(&user)
	c.JSON(http.StatusOK, gin.H{"message": "Cập nhật hồ sơ thành công", "user": user})
}
