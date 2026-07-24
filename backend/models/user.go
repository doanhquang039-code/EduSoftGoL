package models

import (
	"time"
)

type User struct {
	ID            uint       `gorm:"primaryKey" json:"id"`
	NationalID    *string    `gorm:"unique" json:"national_id"`
	FullName      string     `gorm:"not null" json:"full_name"`
	Email         string     `gorm:"unique;not null" json:"email"`
	Password       *string    `json:"-"`
	Phone          *string    `json:"phone"`
	DateOfBirth    *time.Time `json:"date_of_birth"`
	Gender         *string    `json:"gender"`
	AvatarURL      *string    `json:"avatar_url"`
	Nationality    *string    `json:"nationality"`
	EthnicGroup    *string    `json:"ethnic_group"`
	Religion       *string    `json:"religion"`
	ProvinceID     *uint      `json:"province_id"`
	DistrictID     *uint      `json:"district_id"`
	WardID         *uint      `json:"ward_id"`
	AddressDetail  *string    `json:"address_detail"`
	EducationLevel *string    `json:"education_level"`
	AuthProvider   *string    `json:"auth_provider"`
	AuthProviderID *string    `json:"auth_provider_id"`
	Role           string     `gorm:"not null" json:"role"`
	IsActive       bool       `gorm:"default:true" json:"is_active"`
	LastLogin     *time.Time `json:"last_login"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
	DeletedAt     *time.Time `json:"-"`
}
