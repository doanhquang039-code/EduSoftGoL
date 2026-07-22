package models

import (
	"time"
	"gorm.io/gorm"
)

type School struct {
	ID                    uint   `gorm:"primaryKey" json:"id"`
	EducationDepartmentID *uint  `json:"education_department_id"`
	Name                  string `gorm:"not null" json:"name"`
	Code                  string `gorm:"unique;not null" json:"code"`
	Level                 string `gorm:"not null" json:"level"`
	ProvinceID            *uint  `json:"province_id"`
	DistrictID            *uint  `json:"district_id"`
	WardID                *uint  `json:"ward_id"`
	AddressDetail         string `json:"address_detail"`
	Phone                 string `json:"phone"`
	Email                 string `json:"email"`
	Website               string `json:"website"`
	PrincipalName         string `json:"principal_name"`
	Status                string `gorm:"default:'Active'" json:"status"`
	CreatedAt             time.Time
	UpdatedAt             time.Time
	DeletedAt             gorm.DeletedAt `gorm:"index"`
}
