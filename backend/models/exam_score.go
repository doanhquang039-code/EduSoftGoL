package models

import (
	"time"
	"gorm.io/gorm"
)

type ExamScore struct {
	ID               uint    `gorm:"primaryKey" json:"id"`
	StudentProfileID uint    `gorm:"not null" json:"student_profile_id"`
	ExamType         string  `gorm:"not null" json:"exam_type"` // e.g., THPTQG, MockExam
	ExamYear         int     `gorm:"not null" json:"exam_year"`
	Subject          string  `gorm:"not null" json:"subject"`
	Score            float64 `gorm:"type:decimal(4,2);not null" json:"score"`
	CreatedAt        time.Time
	UpdatedAt        time.Time
	DeletedAt        gorm.DeletedAt `gorm:"index"`
}
