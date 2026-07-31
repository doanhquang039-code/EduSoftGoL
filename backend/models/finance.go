package models

import (
	"time"

	"gorm.io/gorm"
)

type TuitionFee struct {
	ID               uint           `gorm:"primaryKey" json:"id"`
	StudentProfileID uint           `gorm:"not null" json:"student_profile_id"`
	Title            string         `gorm:"not null" json:"title"`
	Amount           float64        `gorm:"type:decimal(10,2);not null" json:"amount"`
	DueDate          time.Time      `gorm:"not null" json:"due_date"`
	Status           string         `gorm:"default:Unpaid" json:"status"`
	CreatedAt        time.Time      `json:"created_at"`
	UpdatedAt        time.Time      `json:"updated_at"`
	DeletedAt        gorm.DeletedAt `gorm:"index" json:"-"`
}

func (TuitionFee) TableName() string { return "tuition_fees" }
