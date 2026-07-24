package api

import (
	"fmt"
	"net/http"
	"strconv"

	"EduSoft/database"
	"EduSoft/models"
	"EduSoft/security"
	"EduSoft/services"

	"github.com/brianvoe/gofakeit/v6"
	"github.com/gin-gonic/gin"
)

// GenerateMockData generates random schools, teachers, and students
func GenerateMockData(c *gin.Context) {
	numSchools, _ := strconv.Atoi(c.DefaultQuery("schools", "2"))
	numTeachers, _ := strconv.Atoi(c.DefaultQuery("teachers", "10"))
	numStudents, _ := strconv.Atoi(c.DefaultQuery("students", "50"))

	gofakeit.Seed(0) // Random seed

	// Default password for all mock users
	hashedPassword, _ := security.HashPassword("123456")

	// 1. Generate Schools
	var schools []models.School
	levels := []string{"Primary", "Secondary", "HighSchool", "University"}
	
	for i := 0; i < numSchools; i++ {
		school := models.School{
			Name:          "Trường " + gofakeit.Company(),
			Code:          "SCH-" + gofakeit.UUID()[:8],
			Level:         levels[gofakeit.Number(0, 3)],
			AddressDetail: gofakeit.Address().Address,
			Phone:         gofakeit.Phone(),
			Email:         gofakeit.Email(),
			PrincipalName: gofakeit.Name(),
		}
		database.DB.Create(&school)
		schools = append(schools, school)
	}

	if len(schools) == 0 {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate schools"})
		return
	}

	// 2. Generate Teachers
	for i := 0; i < numTeachers; i++ {
		// Create User
		user := models.User{
			FullName: gofakeit.Name(),
			Email:    gofakeit.Email(),
			Password: &hashedPassword,
			Role:     "Teacher",
		}
		database.DB.Create(&user)
		_ = services.AssignRole(user.ID, "Teacher")

		// Create Profile
		school := schools[gofakeit.Number(0, len(schools)-1)]
		profile := models.TeacherProfile{
			UserID:      user.ID,
			SchoolID:    school.ID,
			TeacherCode: "GV-" + gofakeit.UUID()[:6],
			Degree:      "Cử nhân",
		}
		database.DB.Create(&profile)
	}

	// 3. Generate Students
	for i := 0; i < numStudents; i++ {
		// Create User
		user := models.User{
			FullName: gofakeit.Name(),
			Email:    fmt.Sprintf("student%d@edusoft.com", i),
			Password: &hashedPassword,
			Role:     "Student",
		}
		database.DB.Create(&user)
		_ = services.AssignRole(user.ID, "Student")

		// Create Profile
		school := schools[gofakeit.Number(0, len(schools)-1)]
		profile := models.StudentProfile{
			UserID:         user.ID,
			SchoolID:       school.ID,
			StudentCode:    "HS-" + gofakeit.UUID()[:6],
			EnrollmentYear: gofakeit.Number(2020, 2024),
		}
		database.DB.Create(&profile)

		// Generate Exam Scores for the student
		subjects := []string{"Toán", "Ngữ Văn", "Tiếng Anh", "Vật Lý", "Hóa Học", "Sinh Học"}
		examTypes := []string{"THPTQG", "MockExam_L1", "MockExam_L2"}
		
		for _, eType := range examTypes {
			// Generate 3 random subjects for each exam type
			for s := 0; s < 3; s++ {
				score := models.ExamScore{
					StudentProfileID: profile.ID,
					ExamType:         eType,
					ExamYear:         2024,
					Subject:          subjects[gofakeit.Number(0, len(subjects)-1)],
					Score:            float64(gofakeit.Number(40, 100)) / 10.0, // 4.0 to 10.0
				}
				database.DB.Create(&score)
			}
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"message": fmt.Sprintf("Successfully generated %d schools, %d teachers, and %d students.", numSchools, numTeachers, numStudents),
	})
}
