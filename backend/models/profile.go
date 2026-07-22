package models

import (
	"time"
	"gorm.io/gorm"
)

type StudentProfile struct {
	ID             uint   `gorm:"primaryKey" json:"id"`
	UserID         uint   `gorm:"unique;not null" json:"user_id"`
	SchoolID       uint   `gorm:"not null" json:"school_id"`
	MajorID        *uint  `json:"major_id"`
	StudentCode    string `gorm:"unique;not null" json:"student_code"`
	EnrollmentYear int    `json:"enrollment_year"`
	GraduationYear *int   `json:"graduation_year"`
	Status         string `gorm:"default:'Enrolled'" json:"status"`
	ParentUserID   *uint  `json:"parent_user_id"`
	CreatedAt      time.Time
	UpdatedAt      time.Time
	DeletedAt      gorm.DeletedAt `gorm:"index"`
}

type TeacherProfile struct {
	ID          uint       `gorm:"primaryKey" json:"id"`
	UserID      uint       `gorm:"unique;not null" json:"user_id"`
	SchoolID    uint       `gorm:"not null" json:"school_id"`
	FacultyID   *uint      `json:"faculty_id"`
	TeacherCode string     `gorm:"unique;not null" json:"teacher_code"`
	Degree      string     `json:"degree"`
	HireDate    *time.Time `json:"hire_date"`
	Status      string     `gorm:"default:'Active'" json:"status"`
	CreatedAt   time.Time
	UpdatedAt   time.Time
	DeletedAt   gorm.DeletedAt `gorm:"index"`
}
