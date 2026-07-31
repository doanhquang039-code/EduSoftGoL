package controllers

import (
	"EduSoft/database"
	"EduSoft/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

// GetMyNotifications fetches notifications for the logged in user based on their role
func GetMyNotifications(c *gin.Context) {
	role, _ := c.Get("role")
	userRole := role.(string)

	var notifications []models.Notification
	
	// Simply fetch notifications targeted at this role, or broad ones
	database.DB.Where("target_role = ? OR target_role IS NULL", userRole).Order("created_at desc").Limit(20).Find(&notifications)

	c.JSON(http.StatusOK, gin.H{"notifications": notifications})
}

// BroadcastNotification sends a notification
func BroadcastNotification(c *gin.Context) {
	var notif models.Notification
	if err := c.ShouldBindJSON(&notif); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID, _ := c.Get("user_id")
	uid := userID.(uint)
	notif.SenderID = &uid

	database.DB.Create(&notif)
	c.JSON(http.StatusOK, gin.H{"message": "Notification broadcasted successfully"})
}
