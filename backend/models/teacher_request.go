package models

import "time"

type TeacherRequest struct {
	ID             uint       `gorm:"primaryKey" json:"id"`
	FullName       string     `gorm:"not null" json:"full_name"`
	Email          string     `gorm:"not null" json:"email"`
	Phone          *string    `json:"phone"`
	EducationLevel *string    `json:"education_level"`
	SchoolName     *string    `json:"school_name"`
	Message        *string    `json:"message"`
	Status         string     `gorm:"default:Pending" json:"status"`
	UserID         *uint      `json:"user_id"`
	ReviewedBy     *uint      `json:"reviewed_by"`
	ReviewedAt     *time.Time `json:"reviewed_at"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

func (TeacherRequest) TableName() string { return "teacher_requests" }
