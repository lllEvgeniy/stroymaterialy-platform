package models

import (
	"time"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type UserRole string

const (
	RoleCustomer   UserRole = "customer"
	RoleContractor UserRole = "contractor"
	RoleAdmin      UserRole = "admin"
)

type User struct {
	ID              string         `json:"id" gorm:"primaryKey;type:uuid;default:gen_random_uuid()"`
	Email           string         `json:"email" gorm:"uniqueIndex;not null"`
	PasswordHash    string         `json:"-" gorm:"not null"` // Хеш пароля, не отправляем в JSON
	DisplayName     string         `json:"displayName" gorm:"not null"`
	Phone           string         `json:"phone" gorm:"not null"`
	Role            UserRole       `json:"role" gorm:"not null;default:'customer'"`
	Rating          float64        `json:"rating" gorm:"default:0"`
	CompletedOrders int            `json:"completedOrders" gorm:"default:0"`
	IsVerified      bool           `json:"isVerified" gorm:"default:false"`
	LastLoginAt     *time.Time     `json:"lastLoginAt"`
	CreatedAt       time.Time      `json:"createdAt"`
	UpdatedAt       time.Time      `json:"updatedAt"`
	DeletedAt       gorm.DeletedAt `json:"-" gorm:"index"`
}

// Методы для работы с паролем
func (u *User) SetPassword(password string) error {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	u.PasswordHash = string(hash)
	return nil
}

func (u *User) CheckPassword(password string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(u.PasswordHash), []byte(password))
	return err == nil
}

// Request/Response модели
type UserRegistration struct {
	Email       string   `json:"email" binding:"required,email"`
	Password    string   `json:"password" binding:"required,min=6"`
	DisplayName string   `json:"displayName" binding:"required,min=2"`
	Phone       string   `json:"phone" binding:"required"`
	Role        UserRole `json:"role" binding:"required,oneof=customer contractor"`
}

type UserLogin struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type UserUpdate struct {
	DisplayName string   `json:"displayName,omitempty"`
	Phone       string   `json:"phone,omitempty"`
	Role        UserRole `json:"role,omitempty"`
}

type UserResponse struct {
	ID              string     `json:"id"`
	Email           string     `json:"email"`
	DisplayName     string     `json:"displayName"`
	Phone           string     `json:"phone"`
	Role            UserRole   `json:"role"`
	Rating          float64    `json:"rating"`
	CompletedOrders int        `json:"completedOrders"`
	IsVerified      bool       `json:"isVerified"`
	LastLoginAt     *time.Time `json:"lastLoginAt,omitempty"`
	CreatedAt       time.Time  `json:"createdAt"`
}

// Преобразование User в UserResponse
func (u *User) ToResponse() UserResponse {
	return UserResponse{
		ID:              u.ID,
		Email:           u.Email,
		DisplayName:     u.DisplayName,
		Phone:           u.Phone,
		Role:            u.Role,
		Rating:          u.Rating,
		CompletedOrders: u.CompletedOrders,
		IsVerified:      u.IsVerified,
		LastLoginAt:     u.LastLoginAt,
		CreatedAt:       u.CreatedAt,
	}
}
