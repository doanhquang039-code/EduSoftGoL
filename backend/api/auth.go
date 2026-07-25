package api

import (
	"fmt"
	"net/http"
	"os"

	"EduSoft/database"
	"EduSoft/middleware"
	"EduSoft/models"
	"EduSoft/security"
	"EduSoft/services"
	"EduSoft/utils"

	"github.com/gin-gonic/gin"
)

type CompleteProfileInput struct {
	Role           string `json:"role" binding:"required"`
	EducationLevel string `json:"education_level" binding:"required"`
	Phone          string `json:"phone"`
}

type RegisterInput struct {
	FullName       string `json:"full_name" binding:"required"`
	Email          string `json:"email" binding:"required,email"`
	Password       string `json:"password" binding:"required,min=6"`
	EducationLevel string `json:"education_level" binding:"required"`
}

type TeacherRequestInput struct {
	FullName       string `json:"full_name" binding:"required"`
	Email          string `json:"email" binding:"required,email"`
	Phone          string `json:"phone" binding:"required"`
	EducationLevel string `json:"education_level" binding:"required"`
}

type LoginInput struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

func Register(c *gin.Context) {
	var input RegisterInput

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	role := "Student"

	if err := services.EnsureRoleExists(role); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Role does not exist"})
		return
	}

	// Check if user exists
	var existingUser models.User
	if err := database.DB.Where("email = ?", input.Email).First(&existingUser).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Email already registered"})
		return
	}

	hashedPassword, err := security.HashPassword(input.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	user := models.User{
		FullName:       input.FullName,
		Email:          input.Email,
		Password:       &hashedPassword,
		Role:           role,
		EducationLevel: &input.EducationLevel,
	}

	if err := database.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
		return
	}

	if err := services.AssignRole(user.ID, role); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to assign role"})
		return
	}

	go func() {
		emailData := utils.EmailTemplate{
			Subject: "Chào mừng đến với hệ thống EduSoft",
			Title:   "Đăng ký tài khoản thành công",
			Name:    user.FullName,
			Message: "Chúc mừng bạn đã trở thành thành viên của nền tảng EduSoft. Tài khoản của bạn đã được kích hoạt thành công.",
		}
		if err := utils.SendEmail([]string{user.Email}, emailData); err != nil {
			fmt.Printf("Failed to send welcome email to %s: %v\n", user.Email, err)
		}
	}()

	c.JSON(http.StatusCreated, gin.H{"message": "User registered successfully", "user_id": user.ID})
}

func Login(c *gin.Context) {
	var input LoginInput

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", input.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}

	if user.Password == nil || !security.CheckPasswordHash(input.Password, *user.Password) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}

	token, err := security.GenerateJWT(user.ID, user.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate token"})
		return
	}

	permissions, err := services.GetPermissionsByUserID(user.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load permissions"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":     "Login successful",
		"token":       token,
		"role":        user.Role,
		"permissions": permissions,
		"user": gin.H{
			"id":        user.ID,
			"full_name": user.FullName,
			"email":     user.Email,
			"role":      user.Role,
		},
	})
}

// Me returns the current authenticated user and their permissions.
func Me(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var user models.User
	if err := database.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	permissions, err := services.GetPermissionsByUserID(user.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load permissions"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"user": gin.H{
			"id":        user.ID,
			"full_name": user.FullName,
			"email":     user.Email,
			"role":      user.Role,
		},
		"role":        user.Role,
		"permissions": permissions,
	})
}

func RequestTeacherAccount(c *gin.Context) {
	var input TeacherRequestInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Send email to admin
	emailData := utils.EmailTemplate{
		Subject: "Yêu cầu cấp tài khoản Giáo viên mới",
		Title:   "Yêu cầu cấp tài khoản Giáo viên",
		Name:    "Admin",
		Message: fmt.Sprintf("Có một yêu cầu cấp tài khoản giáo viên mới:\n\nHọ tên: %s\nEmail: %s\nSĐT: %s\nCấp học: %s\n\nVui lòng kiểm tra và liên hệ cấp tài khoản.", input.FullName, input.Email, input.Phone, input.EducationLevel),
	}
	
	adminEmail := os.Getenv("SMTP_USERNAME")
	if adminEmail == "" {
		adminEmail = "doanhquang039@gmail.com"
	}
	
	if err := utils.SendEmail([]string{adminEmail}, emailData); err != nil {
		fmt.Printf("Failed to send teacher request email: %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể gửi email yêu cầu. Vui lòng thử lại sau."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Yêu cầu của bạn đã được gửi thành công. Chúng tôi sẽ liên hệ lại sớm nhất."})
}

func CompleteProfile(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var input CompleteProfileInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := database.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	if user.Role != "OAuthGuest" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Profile already completed"})
		return
	}

	if input.Role == "Student" {
		if err := services.AssignRole(user.ID, "Student"); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to assign role"})
			return
		}
		user.EducationLevel = &input.EducationLevel
		database.DB.Save(&user)

		// Re-generate token
		token, _ := security.GenerateJWT(user.ID, "Student")
		c.JSON(http.StatusOK, gin.H{
			"message": "Profile updated successfully",
			"token":   token,
			"role":    "Student",
		})
		return
	} else if input.Role == "Teacher" {
		emailData := utils.EmailTemplate{
			Subject: "Yêu cầu cấp tài khoản Giáo viên (OAuth)",
			Title:   "Yêu cầu cấp tài khoản Giáo viên",
			Name:    "Admin",
			Message: fmt.Sprintf("Có người dùng yêu cầu cấp quyền Giáo viên:\n\nHọ tên: %s\nEmail: %s\nSĐT: %s\nCấp học: %s\n\nNgười dùng này đã đăng nhập qua OAuth.", user.FullName, user.Email, input.Phone, input.EducationLevel),
		}

		adminEmail := os.Getenv("SMTP_USERNAME")
		if adminEmail == "" {
			adminEmail = "doanhquang039@gmail.com"
		}

		go utils.SendEmail([]string{adminEmail}, emailData)

		c.JSON(http.StatusOK, gin.H{"message": "Teacher request sent. Pending approval."})
		return
	}

	c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid role"})
}
