package api

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"net/http"
	"os"
	"time"

	"EduSoft/database"
	"EduSoft/middleware"
	"EduSoft/models"
	"EduSoft/security"
	"EduSoft/services"
	"EduSoft/utils"

	"github.com/gin-gonic/gin"
)

// ─── Helpers ────────────────────────────────────────────────────────────────

func generateToken() (string, error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

// ─── Input types ────────────────────────────────────────────────────────────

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
	SchoolName     string `json:"school_name"`
	Message        string `json:"message"`
}

type LoginInput struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type ForgotPasswordInput struct {
	Email string `json:"email" binding:"required,email"`
}

type ResetPasswordInput struct {
	Token    string `json:"token" binding:"required"`
	Password string `json:"password" binding:"required,min=6"`
}

type ChangePasswordInput struct {
	OldPassword string `json:"old_password" binding:"required"`
	NewPassword string `json:"new_password" binding:"required,min=6"`
}

// ─── Handlers ────────────────────────────────────────────────────────────────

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

	// Generate email verification token
	verifyToken, err := generateToken()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate verification token"})
		return
	}

	user := models.User{
		FullName:          input.FullName,
		Email:             input.Email,
		Password:          &hashedPassword,
		Role:              role,
		EducationLevel:    &input.EducationLevel,
		VerificationToken: &verifyToken,
	}

	if err := database.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
		return
	}

	if err := services.AssignRole(user.ID, role); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to assign role"})
		return
	}

	// Send verification + welcome email asynchronously
	go func() {
		frontendURL := os.Getenv("FRONTEND_URL")
		if frontendURL == "" {
			frontendURL = "http://localhost:8080"
		}
		verifyLink := fmt.Sprintf("%s/verify-email?token=%s", frontendURL, verifyToken)
		emailData := utils.EmailTemplate{
			Subject: "Xác minh email tài khoản EduSoft của bạn",
			Title:   "Xác minh Email",
			Name:    user.FullName,
			Message: fmt.Sprintf("Cảm ơn bạn đã đăng ký! Vui lòng nhấn link bên dưới để xác minh email của bạn:\n\n%s\n\nLink có hiệu lực trong 24 giờ.", verifyLink),
		}
		if err := utils.SendEmail([]string{user.Email}, emailData); err != nil {
			fmt.Printf("Failed to send verification email to %s: %v\n", user.Email, err)
		}
	}()

	c.JSON(http.StatusCreated, gin.H{
		"message": "Đăng ký thành công! Vui lòng kiểm tra email để xác minh tài khoản.",
		"user_id": user.ID,
	})
}

func Login(c *gin.Context) {
	var input LoginInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", input.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Email hoặc mật khẩu không đúng"})
		return
	}

	// ── Account lockout check ──
	if user.LockedUntil != nil && time.Now().Before(*user.LockedUntil) {
		remaining := time.Until(*user.LockedUntil).Round(time.Minute)
		c.JSON(http.StatusTooManyRequests, gin.H{
			"error": fmt.Sprintf("Tài khoản bị tạm khóa do đăng nhập sai quá nhiều lần. Vui lòng thử lại sau %v.", remaining),
		})
		return
	}

	if !user.IsActive {
		c.JSON(http.StatusForbidden, gin.H{"error": "Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên."})
		return
	}

	if user.Password == nil || !security.CheckPasswordHash(input.Password, *user.Password) {
		// Increment failed attempts
		user.FailedLoginAttempts++
		if user.FailedLoginAttempts >= 5 {
			lockUntil := time.Now().Add(15 * time.Minute)
			user.LockedUntil = &lockUntil
			database.DB.Save(&user)

			// Notify user via email
			go func(u models.User) {
				emailData := utils.EmailTemplate{
					Subject: "Cảnh báo: Tài khoản EduSoft bị tạm khóa",
					Title:   "Cảnh báo Bảo mật",
					Name:    u.FullName,
					Message: "Tài khoản của bạn đã bị tạm khóa 15 phút do đăng nhập sai mật khẩu quá nhiều lần. Nếu không phải bạn, hãy đặt lại mật khẩu ngay.",
				}
				utils.SendEmail([]string{u.Email}, emailData)
			}(user)

			c.JSON(http.StatusTooManyRequests, gin.H{"error": "Tài khoản bị tạm khóa 15 phút do đăng nhập sai quá nhiều lần."})
			return
		}
		database.DB.Save(&user)
		remaining := 5 - user.FailedLoginAttempts
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": fmt.Sprintf("Email hoặc mật khẩu không đúng. Còn %d lần thử trước khi khóa tài khoản.", remaining),
		})
		return
	}

	// ── Login success: reset failed attempts ──
	now := time.Now()
	user.FailedLoginAttempts = 0
	user.LockedUntil = nil
	user.LastLogin = &now
	database.DB.Save(&user)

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
		"message":     "Đăng nhập thành công",
		"token":       token,
		"role":        user.Role,
		"permissions": permissions,
		"user": gin.H{
			"id":                user.ID,
			"full_name":         user.FullName,
			"email":             user.Email,
			"role":              user.Role,
			"email_verified_at": user.EmailVerifiedAt,
		},
	})
}

func VerifyEmail(c *gin.Context) {
	token := c.Query("token")
	if token == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Token is required"})
		return
	}

	var user models.User
	if err := database.DB.Where("verification_token = ?", token).First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Token không hợp lệ hoặc đã hết hạn"})
		return
	}

	if user.EmailVerifiedAt != nil {
		c.JSON(http.StatusOK, gin.H{"message": "Email đã được xác minh trước đó"})
		return
	}

	now := time.Now()
	user.EmailVerifiedAt = &now
	user.VerificationToken = nil
	database.DB.Save(&user)

	c.JSON(http.StatusOK, gin.H{"message": "Xác minh email thành công! Bạn có thể đăng nhập."})
}

func ForgotPassword(c *gin.Context) {
	var input ForgotPasswordInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Always return success to prevent email enumeration
	c.JSON(http.StatusOK, gin.H{"message": "Nếu email tồn tại, chúng tôi sẽ gửi link đặt lại mật khẩu."})

	go func() {
		var user models.User
		if err := database.DB.Where("email = ?", input.Email).First(&user).Error; err != nil {
			return // silently fail — email not found
		}

		resetToken, err := generateToken()
		if err != nil {
			return
		}

		expires := time.Now().Add(1 * time.Hour)
		user.PasswordResetToken = &resetToken
		user.PasswordResetExpires = &expires
		database.DB.Save(&user)

		frontendURL := os.Getenv("FRONTEND_URL")
		if frontendURL == "" {
			frontendURL = "http://localhost:8080"
		}
		resetLink := fmt.Sprintf("%s/reset-password?token=%s", frontendURL, resetToken)

		emailData := utils.EmailTemplate{
			Subject: "Đặt lại mật khẩu EduSoft",
			Title:   "Yêu cầu đặt lại mật khẩu",
			Name:    user.FullName,
			Message: fmt.Sprintf("Chúng tôi nhận được yêu cầu đặt lại mật khẩu của bạn. Nhấn link bên dưới (có hiệu lực 1 giờ):\n\n%s\n\nNếu không phải bạn yêu cầu, hãy bỏ qua email này.", resetLink),
		}
		utils.SendEmail([]string{user.Email}, emailData)
	}()
}

func ResetPassword(c *gin.Context) {
	var input ResetPasswordInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := database.DB.Where("password_reset_token = ?", input.Token).First(&user).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Token không hợp lệ"})
		return
	}

	if user.PasswordResetExpires == nil || time.Now().After(*user.PasswordResetExpires) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Token đã hết hạn. Vui lòng yêu cầu đặt lại mật khẩu mới."})
		return
	}

	hashedPassword, err := security.HashPassword(input.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	user.Password = &hashedPassword
	user.PasswordResetToken = nil
	user.PasswordResetExpires = nil
	user.FailedLoginAttempts = 0
	user.LockedUntil = nil
	database.DB.Save(&user)

	c.JSON(http.StatusOK, gin.H{"message": "Mật khẩu đã được đặt lại thành công. Vui lòng đăng nhập lại."})
}

func ChangePassword(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var input ChangePasswordInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := database.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	if user.Password == nil || !security.CheckPasswordHash(input.OldPassword, *user.Password) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Mật khẩu cũ không đúng"})
		return
	}

	hashedPassword, err := security.HashPassword(input.NewPassword)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	user.Password = &hashedPassword
	database.DB.Save(&user)

	c.JSON(http.StatusOK, gin.H{"message": "Đổi mật khẩu thành công"})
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
			"id":                user.ID,
			"full_name":         user.FullName,
			"email":             user.Email,
			"role":              user.Role,
			"phone":             user.Phone,
			"avatar_url":        user.AvatarURL,
			"email_verified_at": user.EmailVerifiedAt,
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

	// Save to DB instead of just emailing
	req := models.TeacherRequest{
		FullName:       input.FullName,
		Email:          input.Email,
		Phone:          &input.Phone,
		EducationLevel: &input.EducationLevel,
		SchoolName:     &input.SchoolName,
		Message:        &input.Message,
	}
	database.DB.Create(&req)

	// Also email admin
	go func() {
		emailData := utils.EmailTemplate{
			Subject: "Yêu cầu cấp tài khoản Giáo viên mới",
			Title:   "Yêu cầu cấp tài khoản Giáo viên",
			Name:    "Admin",
			Message: fmt.Sprintf("Có một yêu cầu mới cần duyệt:\n\nHọ tên: %s\nEmail: %s\nSĐT: %s\nCấp học: %s\nTrường: %s\n\nVào trang Admin > Teacher Requests để duyệt.", input.FullName, input.Email, input.Phone, input.EducationLevel, input.SchoolName),
		}
		adminEmail := os.Getenv("SMTP_USERNAME")
		if adminEmail == "" {
			adminEmail = "doanhquang039@gmail.com"
		}
		utils.SendEmail([]string{adminEmail}, emailData)
	}()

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
		user.Role = "Student"
		user.EducationLevel = &input.EducationLevel
		database.DB.Save(&user)

		token, _ := security.GenerateJWT(user.ID, "Student")
		c.JSON(http.StatusOK, gin.H{
			"message": "Profile updated successfully",
			"token":   token,
			"role":    "Student",
		})
		return
	} else if input.Role == "Teacher" {
		req := models.TeacherRequest{
			FullName: user.FullName,
			Email:    user.Email,
			Phone:    &input.Phone,
			UserID:   &user.ID,
		}
		database.DB.Create(&req)

		go func() {
			emailData := utils.EmailTemplate{
				Subject: "Yêu cầu cấp tài khoản Giáo viên (OAuth)",
				Title:   "Yêu cầu cấp quyền Giáo viên",
				Name:    "Admin",
				Message: fmt.Sprintf("Người dùng OAuth yêu cầu quyền giáo viên:\n\nHọ tên: %s\nEmail: %s", user.FullName, user.Email),
			}
			adminEmail := os.Getenv("SMTP_USERNAME")
			if adminEmail == "" {
				adminEmail = "doanhquang039@gmail.com"
			}
			utils.SendEmail([]string{adminEmail}, emailData)
		}()

		c.JSON(http.StatusOK, gin.H{"message": "Yêu cầu quyền Giáo viên đã được gửi. Chờ Admin phê duyệt."})
		return
	}

	c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid role"})
}
