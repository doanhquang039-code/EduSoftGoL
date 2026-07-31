package models

import (
	"time"

	"gorm.io/gorm"
)

type Faculty struct {
	ID              uint           `gorm:"primaryKey" json:"id"`
	SchoolID        uint           `gorm:"not null" json:"school_id"`
	Name            string         `gorm:"not null" json:"name"`
	Description     string         `json:"description"`
	HeadOfFacultyID *uint          `json:"head_of_faculty_id"`
	CreatedAt       time.Time      `json:"created_at"`
	UpdatedAt       time.Time      `json:"updated_at"`
	DeletedAt       gorm.DeletedAt `gorm:"index" json:"-"`
}

func (Faculty) TableName() string { return "faculties" }

type AcademicYear struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	SchoolID  uint           `gorm:"not null" json:"school_id"`
	StartYear int            `gorm:"not null" json:"start_year"`
	EndYear   int            `gorm:"not null" json:"end_year"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

func (AcademicYear) TableName() string { return "academic_years" }

type ClassRoom struct {
	ID             uint           `gorm:"primaryKey" json:"id"`
	SchoolID       uint           `gorm:"not null" json:"school_id"`
	AcademicYearID uint           `gorm:"not null" json:"academic_year_id"`
	SemesterID     *uint          `json:"semester_id"`
	SubjectID      *uint          `json:"subject_id"`
	Name           string         `gorm:"not null" json:"name"`
	MaxStudents    int            `gorm:"default:40" json:"max_students"`
	FormTeacherID  *uint          `json:"form_teacher_id"`
	CreatedAt      time.Time      `json:"created_at"`
	UpdatedAt      time.Time      `json:"updated_at"`
	DeletedAt      gorm.DeletedAt `gorm:"index" json:"-"`
}

func (ClassRoom) TableName() string { return "class_rooms" }

type ExamRoom struct {
	ID           uint           `gorm:"primaryKey" json:"id"`
	SchoolID     uint           `gorm:"not null" json:"school_id"`
	RoomID       *uint          `json:"room_id"`
	Name         string         `gorm:"not null" json:"name"`
	Code         string         `gorm:"not null" json:"code"`
	Capacity     int            `gorm:"default:30" json:"capacity"`
	BuildingName string         `json:"building_name"`
	FloorLabel   string         `json:"floor_label"`
	Status       string         `gorm:"default:Available" json:"status"`
	Notes        string         `json:"notes"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`
}

func (ExamRoom) TableName() string { return "exam_rooms" }

type MockExam struct {
	ID               uint           `gorm:"primaryKey" json:"id"`
	SchoolID         uint           `gorm:"not null" json:"school_id"`
	SubjectID        *uint          `json:"subject_id"`
	Title            string         `gorm:"not null" json:"title"`
	Code             string         `gorm:"not null" json:"code"`
	EducationLevel   string         `gorm:"not null" json:"education_level"`
	DurationMinutes  int            `gorm:"default:90" json:"duration_minutes"`
	TotalQuestions   int            `json:"total_questions"`
	MaxScore         float64        `gorm:"type:decimal(6,2)" json:"max_score"`
	Description      string         `json:"description"`
	Status           string         `gorm:"default:Draft" json:"status"`
	ExamDate         *time.Time     `json:"exam_date"`
	CreatedBy        *uint          `json:"created_by"`
	CreatedAt        time.Time      `json:"created_at"`
	UpdatedAt        time.Time      `json:"updated_at"`
	DeletedAt        gorm.DeletedAt `gorm:"index" json:"-"`
}

func (MockExam) TableName() string { return "mock_exams" }

type MockExamSession struct {
	ID            uint           `gorm:"primaryKey" json:"id"`
	MockExamID    uint           `gorm:"not null" json:"mock_exam_id"`
	ExamRoomID    uint           `gorm:"not null" json:"exam_room_id"`
	StartTime     time.Time      `gorm:"not null" json:"start_time"`
	EndTime       time.Time      `gorm:"not null" json:"end_time"`
	ProctorUserID *uint          `json:"proctor_user_id"`
	Status        string         `gorm:"default:Scheduled" json:"status"`
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}

func (MockExamSession) TableName() string { return "mock_exam_sessions" }

type Enrollment struct {
	ID               uint           `gorm:"primaryKey" json:"id"`
	StudentProfileID uint           `gorm:"not null" json:"student_profile_id"`
	ClassRoomID      uint           `gorm:"not null" json:"class_room_id"`
	EnrollmentDate   *time.Time     `json:"enrollment_date"`
	Status           string         `gorm:"default:Active" json:"status"`
	CreatedAt        time.Time      `json:"created_at"`
	UpdatedAt        time.Time      `json:"updated_at"`
	DeletedAt        gorm.DeletedAt `gorm:"index" json:"-"`
	
	StudentProfile   StudentProfile `gorm:"foreignKey:StudentProfileID" json:"student_profile,omitempty"`
}

func (Enrollment) TableName() string { return "enrollments" }
