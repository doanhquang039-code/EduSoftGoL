package models

import (
	"time"

	"gorm.io/gorm"
)

type Notification struct {
	ID            uint           `gorm:"primaryKey" json:"id"`
	SenderID      *uint          `json:"sender_id"`
	Title         string         `gorm:"not null" json:"title"`
	Content       string         `gorm:"not null" json:"content"`
	TargetRole    *string        `json:"target_role"`
	TargetClassID *uint          `json:"target_class_id"`
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}

func (Notification) TableName() string { return "notifications" }
