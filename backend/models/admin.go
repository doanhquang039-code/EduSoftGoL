package models

import (
	"time"
	"gorm.io/gorm"
)

type Province struct {
	ID        uint   `gorm:"primaryKey" json:"id"`
	Name      string `gorm:"not null" json:"name"`
	Code      string `gorm:"unique;not null" json:"code"`
	CreatedAt time.Time
	UpdatedAt time.Time
	DeletedAt gorm.DeletedAt `gorm:"index"`
}

type District struct {
	ID         uint   `gorm:"primaryKey" json:"id"`
	ProvinceID uint   `json:"province_id"`
	Name       string `gorm:"not null" json:"name"`
	Code       string `gorm:"unique;not null" json:"code"`
	Province   Province `gorm:"foreignKey:ProvinceID"`
	CreatedAt  time.Time
	UpdatedAt  time.Time
	DeletedAt  gorm.DeletedAt `gorm:"index"`
}

type Ward struct {
	ID         uint   `gorm:"primaryKey" json:"id"`
	DistrictID uint   `json:"district_id"`
	Name       string `gorm:"not null" json:"name"`
	Code       string `gorm:"unique;not null" json:"code"`
	District   District `gorm:"foreignKey:DistrictID"`
	CreatedAt  time.Time
	UpdatedAt  time.Time
	DeletedAt  gorm.DeletedAt `gorm:"index"`
}

type EducationDepartment struct {
	ID         uint   `gorm:"primaryKey" json:"id"`
	Name       string `gorm:"not null" json:"name"`
	Level      string `gorm:"not null" json:"level"` // Ministry, Provincial, District
	ParentID   *uint  `json:"parent_id"`
	ProvinceID *uint  `json:"province_id"`
	DistrictID *uint  `json:"district_id"`
	Parent     *EducationDepartment `gorm:"foreignKey:ParentID"`
	Province   *Province            `gorm:"foreignKey:ProvinceID"`
	District   *District            `gorm:"foreignKey:DistrictID"`
	CreatedAt  time.Time
	UpdatedAt  time.Time
	DeletedAt  gorm.DeletedAt `gorm:"index"`
}
