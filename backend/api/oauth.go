package api

import (
	"fmt"
	"net/http"

	"EduSoft/database"
	"EduSoft/models"
	"EduSoft/security"
	"EduSoft/services"

	"github.com/gin-gonic/gin"
	"github.com/markbates/goth/gothic"
)

// OauthBegin starts the OAuth authentication process
func OauthBegin(c *gin.Context) {
	provider := c.Param("provider")
	q := c.Request.URL.Query()
	q.Add("provider", provider)
	c.Request.URL.RawQuery = q.Encode()

	gothic.BeginAuthHandler(c.Writer, c.Request)
}

// OauthCallback handles the callback from the OAuth provider
func OauthCallback(c *gin.Context) {
	provider := c.Param("provider")
	q := c.Request.URL.Query()
	q.Add("provider", provider)
	c.Request.URL.RawQuery = q.Encode()

	gothUser, err := gothic.CompleteUserAuth(c.Writer, c.Request)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Authentication failed", "details": err.Error()})
		return
	}

	// Check if user exists by email or provider ID
	var user models.User
	result := database.DB.Where("email = ? OR (auth_provider = ? AND auth_provider_id = ?)", gothUser.Email, provider, gothUser.UserID).First(&user)
	
	if result.Error != nil {
		// User does not exist, create a new one
		role := "OAuthGuest"
		eduLevel := "Chưa xác định" // Default as discussed
		
		if err := services.EnsureRoleExists(role); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Role does not exist"})
			return
		}

		user = models.User{
			FullName:       gothUser.Name,
			Email:          gothUser.Email,
			Role:           role,
			EducationLevel: &eduLevel,
			AuthProvider:   &provider,
			AuthProviderID: &gothUser.UserID,
		}
		
		if gothUser.AvatarURL != "" {
			user.AvatarURL = &gothUser.AvatarURL
		}

		if err := database.DB.Create(&user).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
			return
		}

		if err := services.AssignRole(user.ID, role); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to assign role"})
			return
		}
	} else if user.AuthProvider == nil {
		// Link this OAuth account to their existing account.
		user.AuthProvider = &provider
		user.AuthProviderID = &gothUser.UserID
		database.DB.Save(&user)
	}

	// Generate JWT
	token, err := security.GenerateJWT(user.ID, user.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate token"})
		return
	}

	// Redirect to frontend with token
	redirectURL := fmt.Sprintf("/oauth/callback?token=%s", token)
	c.Redirect(http.StatusTemporaryRedirect, redirectURL)
}
