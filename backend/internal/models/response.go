package models

import (
	"time"

	"gorm.io/gorm"
)

type ResponseStatus string

const (
	ResponseStatusPending  ResponseStatus = "pending"
	ResponseStatusAccepted ResponseStatus = "accepted"
	ResponseStatusRejected ResponseStatus = "rejected"
)

type OrderResponseModel struct {
	ID           string         `json:"id" gorm:"primaryKey;type:uuid;default:gen_random_uuid()"`
	OrderID      string         `json:"order_id" gorm:"not null"`
	Order        Order          `json:"order" gorm:"foreignKey:OrderID"`
	ContractorID string         `json:"contractor_id" gorm:"not null"`
	Contractor   User           `json:"contractor" gorm:"foreignKey:ContractorID"`
	Price        float64        `json:"price" gorm:"not null"`
	Message      string         `json:"message"`
	DeliveryTime *time.Time     `json:"delivery_time"`
	Status       ResponseStatus `json:"status" gorm:"type:varchar(20);default:'pending'"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `json:"-" gorm:"index"`
}

type OrderResponseCreate struct {
	OrderID      string     `json:"order_id" binding:"required"`
	Price        float64    `json:"price" binding:"required,gt=0"`
	Message      string     `json:"message"`
	DeliveryTime *time.Time `json:"delivery_time"`
}

type OrderResponseUpdate struct {
	Price        float64        `json:"price"`
	Message      string         `json:"message"`
	DeliveryTime *time.Time     `json:"delivery_time"`
	Status       ResponseStatus `json:"status"`
}

type OrderResponseResponse struct {
	ID           string         `json:"id"`
	OrderID      string         `json:"orderId"`
	ContractorID string         `json:"contractorId"`
	Contractor   UserResponse   `json:"contractor"`
	Price        float64        `json:"price"`
	Message      string         `json:"message"`
	DeliveryTime *time.Time     `json:"deliveryTime"`
	Status       ResponseStatus `json:"status"`
	CreatedAt    time.Time      `json:"createdAt"`
} 