package db

import (
	"fmt"
	"log"

	"stroymaterialy-backend/config"
	"stroymaterialy-backend/internal/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

type Database struct {
	DB *gorm.DB
}

func NewDatabase(cfg config.DatabaseConfig) (*Database, error) {
	dsn := fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=%s",
		cfg.Host,
		cfg.Port,
		cfg.User,
		cfg.Password,
		cfg.DBName,
		cfg.SSLMode,
	)

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		return nil, fmt.Errorf("failed to connect to database: %w", err)
	}

	// Автомиграция моделей
	if err := autoMigrate(db); err != nil {
		return nil, fmt.Errorf("failed to auto migrate: %w", err)
	}

	log.Println("Database connected successfully")
	return &Database{DB: db}, nil
}

func autoMigrate(db *gorm.DB) error {
	return db.AutoMigrate(
		&models.User{},
		&models.Order{},
		&models.OrderResponseModel{},
	)
}

func (d *Database) Close() error {
	sqlDB, err := d.DB.DB()
	if err != nil {
		return err
	}
	return sqlDB.Close()
}

// Методы для работы с пользователями
func (d *Database) CreateUser(user *models.User) error {
	return d.DB.Create(user).Error
}

func (d *Database) GetUserByEmail(email string) (*models.User, error) {
	var user models.User
	err := d.DB.Where("email = ?", email).First(&user).Error
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (d *Database) GetUserByID(id string) (*models.User, error) {
	var user models.User
	err := d.DB.Where("id = ?", id).First(&user).Error
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (d *Database) UpdateUser(user *models.User) error {
	return d.DB.Save(user).Error
}

// Методы для работы с заказами
func (d *Database) CreateOrder(order *models.Order) error {
	return d.DB.Create(order).Error
}

func (d *Database) GetOrderByID(id string) (*models.Order, error) {
	var order models.Order
	err := d.DB.Preload("Customer").Preload("SelectedContractor").Where("id = ?", id).First(&order).Error
	if err != nil {
		return nil, err
	}
	return &order, nil
}

func (d *Database) GetOrdersByCustomerID(customerID string) ([]models.Order, error) {
	var orders []models.Order
	err := d.DB.Preload("Customer").Preload("SelectedContractor").Where("customer_id = ?", customerID).Find(&orders).Error
	return orders, err
}

func (d *Database) GetOpenOrders() ([]models.Order, error) {
	var orders []models.Order
	err := d.DB.Preload("Customer").Where("status = ?", models.OrderStatusOpen).Find(&orders).Error
	return orders, err
}

func (d *Database) UpdateOrder(order *models.Order) error {
	return d.DB.Save(order).Error
}

// Методы для работы с откликами
func (d *Database) CreateResponse(response *models.OrderResponseModel) error {
	return d.DB.Create(response).Error
}

func (d *Database) CreateOrderResponse(response *models.OrderResponseModel) error {
	return d.DB.Create(response).Error
}

func (d *Database) GetResponseByID(id string) (*models.OrderResponseModel, error) {
	var response models.OrderResponseModel
	err := d.DB.Preload("Contractor").Preload("Order").Where("id = ?", id).First(&response).Error
	if err != nil {
		return nil, err
	}
	return &response, nil
}

func (d *Database) GetResponsesByOrderID(orderID string) ([]models.OrderResponseModel, error) {
	var responses []models.OrderResponseModel
	err := d.DB.Preload("Contractor").Where("order_id = ?", orderID).Find(&responses).Error
	return responses, err
}

func (d *Database) GetOrderResponsesByOrderID(orderID string) ([]models.OrderResponseModel, error) {
	var responses []models.OrderResponseModel
	err := d.DB.Preload("Contractor").Where("order_id = ?", orderID).Find(&responses).Error
	return responses, err
}

func (d *Database) GetResponsesByContractorID(contractorID string) ([]models.OrderResponseModel, error) {
	var responses []models.OrderResponseModel
	err := d.DB.Preload("Contractor").Preload("Order").Where("contractor_id = ?", contractorID).Find(&responses).Error
	return responses, err
}

func (d *Database) GetResponsesByCustomerID(customerID string) ([]models.OrderResponseModel, error) {
	var responses []models.OrderResponseModel
	err := d.DB.Preload("Contractor").Preload("Order").
		Joins("JOIN orders ON order_response_models.order_id = orders.id").
		Where("orders.customer_id = ?", customerID).Find(&responses).Error
	return responses, err
}

func (d *Database) GetResponseByOrderAndContractor(orderID, contractorID string) (*models.OrderResponseModel, error) {
	var response models.OrderResponseModel
	err := d.DB.Where("order_id = ? AND contractor_id = ?", orderID, contractorID).First(&response).Error
	if err != nil {
		return nil, err
	}
	return &response, nil
}

func (d *Database) UpdateOrderResponse(response *models.OrderResponseModel) error {
	return d.DB.Save(response).Error
}
