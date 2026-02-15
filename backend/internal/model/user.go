package model

import (
	"time"

	"gorm.io/gorm"
)

type User struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	Username    string         `gorm:"uniqueIndex;not null;size:255" json:"username"`
	Name        string         `gorm:"not null" json:"name"`
	Email       string         `gorm:"uniqueIndex;not null;size:255" json:"email"`
	Password    string         `gorm:"not null" json:"-"`
	Role        string         `gorm:"type:enum('admin','kasir');default:'kasir';not null" json:"role"`
	Gender      string         `gorm:"type:enum('male','female');not null" json:"gender"`
	PhoneNumber string         `gorm:"not null;size:20" json:"phone_number"`
	Address     string         `gorm:"not null;type:text" json:"address"`
	Active      bool           `gorm:"default:true;not null" json:"active"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
