package controllers

import (
	"EduSoft/database"
	"EduSoft/middleware"
	"EduSoft/models"
	"EduSoft/services"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		return true // Allow all origins for now
	},
}

// ServeWS handles websocket requests from the peer.
func ServeWS(c *gin.Context) {
	// Require authentication to connect to WS.
	// We can pass token as query param since standard WS doesn't easily support auth headers in browser.
	// Or we can rely on middleware if the client handles it, but typically WS needs query param auth.
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		return
	}
	client := &services.Client{
		Hub:    services.Hub,
		Conn:   conn,
		Send:   make(chan []byte, 256),
		UserID: int(userID),
	}
	client.Hub.Register <- client

	// Allow collection of memory referenced by the caller by doing all work in
	// new goroutines.
	go client.WritePump()
	go client.ReadPump()
}

// GetChatHistory fetches chat history between current user and another user
func GetChatHistory(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	otherUserIDStr := c.Param("userId")
	otherUserID, err := strconv.Atoi(otherUserIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	var messages []models.Message
	database.DB.Where("(sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)",
		userID, otherUserID, otherUserID, userID).
		Order("created_at asc").
		Preload("Sender").Preload("Receiver").
		Find(&messages)

	// Mark messages as read
	database.DB.Model(&models.Message{}).
		Where("sender_id = ? AND receiver_id = ? AND is_read = ?", otherUserID, userID, false).
		Update("is_read", true)

	c.JSON(http.StatusOK, gin.H{"data": messages})
}

// GetChatContacts fetches users the current user has chatted with
func GetChatContacts(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	// Simple approach: get all users for now, or distinct from messages table
	// In a real application, you'd only want users they had a conversation with, or students in their class, etc.
	// Let's return all users except current user for now for simplicity of this prototype.
	var users []models.User
	database.DB.Where("id != ?", userID).Find(&users)

	c.JSON(http.StatusOK, gin.H{"data": users})
}
