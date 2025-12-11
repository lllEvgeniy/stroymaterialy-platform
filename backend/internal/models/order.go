package models

import (
	"time"

	"gorm.io/gorm"
)

type OrderStatus string

const (
	OrderStatusOpen       OrderStatus = "open"
	OrderStatusInProgress OrderStatus = "in_progress"
	OrderStatusCompleted  OrderStatus = "completed"
	OrderStatusCancelled  OrderStatus = "cancelled"
)

type MaterialType string

const (
	MaterialTypeSand     MaterialType = "sand"
	MaterialTypeGravel   MaterialType = "gravel"
	MaterialTypeCement   MaterialType = "cement"
	MaterialTypeBricks   MaterialType = "bricks"
	MaterialTypeConcrete MaterialType = "concrete"
	MaterialTypeOther    MaterialType = "other"
)

type Order struct {
	ID                   string       `json:"id" gorm:"primaryKey;type:uuid;default:gen_random_uuid()"`
	CustomerID           string       `json:"customer_id" gorm:"not null"`
	Customer             User         `json:"customer" gorm:"foreignKey:CustomerID"`
	Title                string       `json:"title" gorm:"not null"`
	Description          string       `json:"description"`
	MaterialType         MaterialType `json:"material_type" gorm:"type:varchar(50);not null"`
	Volume               float64      `json:"volume" gorm:"not null"` // в м³
	DeliveryAddress      string       `json:"delivery_address" gorm:"not null"`
	PriceRangeMin        *float64     `json:"price_range_min"`
	PriceRangeMax        *float64     `json:"price_range_max"`
	Status               OrderStatus  `json:"status" gorm:"type:varchar(20);default:'open'"`
	SelectedContractorID *string      `json:"selected_contractor_id"`
	SelectedContractor   *User        `json:"selected_contractor" gorm:"foreignKey:SelectedContractorID"`
	CreatedAt            time.Time    `json:"created_at"`
	UpdatedAt            time.Time    `json:"updated_at"`
	DeletedAt            gorm.DeletedAt `json:"-" gorm:"index"`
}

type OrderCreate struct {
	Title           string       `json:"title" binding:"required"`
	Description     string       `json:"description"`
	MaterialType    MaterialType `json:"material_type" binding:"required"`
	Volume          float64      `json:"volume" binding:"required,gt=0"`
	DeliveryAddress string       `json:"delivery_address" binding:"required"`
	PriceRangeMin   *float64     `json:"price_range_min"`
	PriceRangeMax   *float64     `json:"price_range_max"`
}

type OrderUpdate struct {
	Title           string       `json:"title"`
	Description     string       `json:"description"`
	MaterialType    MaterialType `json:"material_type"`
	Volume          float64      `json:"volume"`
	DeliveryAddress string       `json:"delivery_address"`
	PriceRangeMin   *float64     `json:"price_range_min"`
	PriceRangeMax   *float64     `json:"price_range_max"`
	Status          OrderStatus  `json:"status"`
}

type OrderResponse struct {
	ID                   string       `json:"id"`
	CustomerID           string       `json:"customerId"`
	Customer             UserResponse `json:"customer"`
	Title                string       `json:"title"`
	Description          string       `json:"description"`
	MaterialType         MaterialType `json:"materialType"`
	Volume               float64      `json:"volume"`
	DeliveryAddress      string       `json:"deliveryAddress"`
	PriceRangeMin        *float64     `json:"priceRangeMin"`
	PriceRangeMax        *float64     `json:"priceRangeMax"`
	Status               OrderStatus  `json:"status"`
	SelectedContractorID *string      `json:"selectedContractorId"`
	SelectedContractor   *UserResponse `json:"selectedContractor,omitempty"`
	CreatedAt            time.Time    `json:"createdAt"`
	UpdatedAt            time.Time    `json:"updatedAt"`
} 