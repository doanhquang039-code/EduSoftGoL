package controllers

import (
	"EduSoft/database"
	"EduSoft/middleware"
	"EduSoft/models"
	"EduSoft/security"
	"EduSoft/services"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/xuri/excelize/v2"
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

// ─── Import/Export Students ───────────────────────────────────────────────────

func ExportStudents(c *gin.Context) {
	var students []models.User
	database.DB.Where("role = ?", "Student").Find(&students)

	f := excelize.NewFile()
	sheetName := "Sheet1"

	// Write headers
	headers := []string{"ID", "Họ Tên", "Email", "Số điện thoại", "Giới tính", "Ngày tạo"}
	for i, h := range headers {
		cell, _ := excelize.CoordinatesToCellName(i+1, 1)
		f.SetCellValue(sheetName, cell, h)
	}

	// Write data
	for row, s := range students {
		phone := ""
		if s.Phone != nil {
			phone = *s.Phone
		}
		gender := ""
		if s.Gender != nil {
			gender = *s.Gender
		}

		f.SetCellValue(sheetName, "A"+strconv.Itoa(row+2), s.ID)
		f.SetCellValue(sheetName, "B"+strconv.Itoa(row+2), s.FullName)
		f.SetCellValue(sheetName, "C"+strconv.Itoa(row+2), s.Email)
		f.SetCellValue(sheetName, "D"+strconv.Itoa(row+2), phone)
		f.SetCellValue(sheetName, "E"+strconv.Itoa(row+2), gender)
		f.SetCellValue(sheetName, "F"+strconv.Itoa(row+2), s.CreatedAt.Format("2006-01-02 15:04:05"))
	}

	c.Header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
	c.Header("Content-Disposition", "attachment; filename=students.xlsx")
	if err := f.Write(c.Writer); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể xuất file Excel"})
	}
}

func ImportStudents(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Không tìm thấy file tải lên"})
		return
	}

	src, err := file.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể mở file"})
		return
	}
	defer src.Close()

	f, err := excelize.OpenReader(src)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File Excel không hợp lệ"})
		return
	}
	defer f.Close()

	rows, err := f.GetRows("Sheet1")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Không đọc được dữ liệu Sheet1"})
		return
	}

	successCount := 0
	for i, row := range rows {
		if i == 0 {
			continue // skip header
		}
		if len(row) < 2 {
			continue
		}
		fullName := row[0]
		email := row[1]
		if fullName == "" || email == "" {
			continue
		}

		hashedPwd, _ := security.HashPassword("123456") // Mật khẩu mặc định

		hashedPwdStr := string(hashedPwd)

		user := models.User{
			FullName: fullName,
			Email:    email,
			Password: &hashedPwdStr,
			Role:     "Student",
		}
		if len(row) > 2 {
			user.Phone = &row[2]
		}
		if len(row) > 3 {
			user.Gender = &row[3]
		}

		if err := database.DB.Create(&user).Error; err == nil {
			services.AssignRole(user.ID, "Student")
			successCount++
		}
	}

	c.JSON(http.StatusOK, gin.H{"message": "Import thành công", "success_count": successCount})
}
