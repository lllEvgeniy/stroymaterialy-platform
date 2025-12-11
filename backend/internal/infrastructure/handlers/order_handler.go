package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"stroymaterialy-backend/internal/infrastructure/db"
	"stroymaterialy-backend/internal/models"
)

type OrderHandler struct {
	db *db.Database
}

func NewOrderHandler(db *db.Database) *OrderHandler {
	return &OrderHandler{db: db}
}

// GetOrders возвращает список заказов в зависимости от роли пользователя
func (h *OrderHandler) GetOrders(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized", "message": "Пользователь не авторизован"})
		return
	}

	user, err := h.db.GetUserByID(userID.(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка получения данных пользователя"})
		return
	}

	var orders []models.Order
	if user.Role == "customer" {
		// Для заказчика показываем только его заказы
		orders, err = h.db.GetOrdersByCustomerID(userID.(string))
	} else {
		// Для исполнителя показываем все открытые заказы
		orders, err = h.db.GetOpenOrders()
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка получения заказов"})
		return
	}

	// Преобразуем заказы в формат для frontend
	orderResponses := make([]models.OrderResponse, len(orders))
	for i, order := range orders {
		orderResponses[i] = toOrderResponse(&order)
	}

	c.JSON(http.StatusOK, orderResponses)
}

// CreateOrder создает новый заказ
func (h *OrderHandler) CreateOrder(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized", "message": "Пользователь не авторизован"})
		return
	}

	var request models.OrderCreate
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "validation_error", "message": "Неверные данные заказа"})
		return
	}

	// Валидация ценового диапазона
	if request.PriceRangeMin != nil && request.PriceRangeMax != nil {
		if *request.PriceRangeMin > *request.PriceRangeMax {
			c.JSON(http.StatusBadRequest, gin.H{"error": "validation_error", "message": "Минимальная цена не может быть больше максимальной"})
			return
		}
	}
	if request.PriceRangeMin != nil && *request.PriceRangeMin < 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "validation_error", "message": "Цена не может быть отрицательной"})
		return
	}
	if request.PriceRangeMax != nil && *request.PriceRangeMax < 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "validation_error", "message": "Цена не может быть отрицательной"})
		return
	}

	order := models.Order{
		CustomerID:      userID.(string),
		Title:           request.Title,
		Description:     request.Description,
		MaterialType:    request.MaterialType,
		Volume:          request.Volume,
		DeliveryAddress: request.DeliveryAddress,
		PriceRangeMin:   request.PriceRangeMin,
		PriceRangeMax:   request.PriceRangeMax,
		Status:          models.OrderStatusOpen,
	}

	if err := h.db.CreateOrder(&order); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка создания заказа"})
		return
	}

	// Загружаем заказ с customer данными
	createdOrder, err := h.db.GetOrderByID(order.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка получения созданного заказа"})
		return
	}

	c.JSON(http.StatusCreated, toOrderResponse(createdOrder))
}

// GetOrder возвращает заказ по ID
func (h *OrderHandler) GetOrder(c *gin.Context) {
	orderID := c.Param("id")
	if orderID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "validation_error", "message": "ID заказа обязателен"})
		return
	}

	order, err := h.db.GetOrderByID(orderID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "not_found", "message": "Заказ не найден"})
		return
	}

	c.JSON(http.StatusOK, toOrderResponse(order))
}

// UpdateOrder обновляет заказ
func (h *OrderHandler) UpdateOrder(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized", "message": "Пользователь не авторизован"})
		return
	}

	orderID := c.Param("id")
	if orderID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "validation_error", "message": "ID заказа обязателен"})
		return
	}

	// Проверяем, что заказ существует и принадлежит пользователю
	order, err := h.db.GetOrderByID(orderID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "not_found", "message": "Заказ не найден"})
		return
	}

	user, err := h.db.GetUserByID(userID.(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка получения данных пользователя"})
		return
	}

	// Только заказчик может редактировать свои заказы
	// Исполнители не могут редактировать заказы
	if user.Role != "customer" {
		c.JSON(http.StatusForbidden, gin.H{"error": "forbidden", "message": "Только заказчики могут редактировать заказы"})
		return
	}

	if order.CustomerID != userID.(string) {
		c.JSON(http.StatusForbidden, gin.H{"error": "forbidden", "message": "Нет прав для редактирования этого заказа"})
		return
	}

	var request models.OrderUpdate
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "validation_error", "message": "Неверные данные заказа"})
		return
	}

	// Обновляем только разрешенные поля
	if request.Title != "" {
		order.Title = request.Title
	}
	if request.Description != "" {
		order.Description = request.Description
	}
	if request.MaterialType != "" {
		order.MaterialType = request.MaterialType
	}
	if request.Volume > 0 {
		order.Volume = request.Volume
	}
	if request.DeliveryAddress != "" {
		order.DeliveryAddress = request.DeliveryAddress
	}
	if request.PriceRangeMin != nil {
		order.PriceRangeMin = request.PriceRangeMin
	}
	if request.PriceRangeMax != nil {
		order.PriceRangeMax = request.PriceRangeMax
	}
	if request.Status != "" {
		order.Status = request.Status
	}

	if err := h.db.UpdateOrder(order); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка обновления заказа"})
		return
	}

	c.JSON(http.StatusOK, toOrderResponse(order))
}

// DeleteOrder удаляет заказ
func (h *OrderHandler) DeleteOrder(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized", "message": "Пользователь не авторизован"})
		return
	}

	orderID := c.Param("id")
	if orderID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "validation_error", "message": "ID заказа обязателен"})
		return
	}

	// Проверяем, что заказ существует и принадлежит пользователю
	order, err := h.db.GetOrderByID(orderID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "not_found", "message": "Заказ не найден"})
		return
	}

	user, err := h.db.GetUserByID(userID.(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка получения данных пользователя"})
		return
	}

	// Только заказчик может удалять свои заказы
	// Исполнители не могут удалять заказы
	if user.Role != "customer" {
		c.JSON(http.StatusForbidden, gin.H{"error": "forbidden", "message": "Только заказчики могут удалять заказы"})
		return
	}

	if order.CustomerID != userID.(string) {
		c.JSON(http.StatusForbidden, gin.H{"error": "forbidden", "message": "Нет прав для удаления этого заказа"})
		return
	}

	// Мягкое удаление через GORM
	if err := h.db.DB.Delete(order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка удаления заказа"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Заказ успешно удален"})
}

// toOrderResponse преобразует Order в OrderResponse для frontend
func toOrderResponse(order *models.Order) models.OrderResponse {
	var selectedContractor *models.UserResponse
	if order.SelectedContractor != nil {
		selectedContractor = &models.UserResponse{
			ID:              order.SelectedContractor.ID,
			Email:           order.SelectedContractor.Email,
			DisplayName:     order.SelectedContractor.DisplayName,
			Phone:           order.SelectedContractor.Phone,
			Role:            order.SelectedContractor.Role,
			Rating:          order.SelectedContractor.Rating,
			CompletedOrders: order.SelectedContractor.CompletedOrders,
			IsVerified:      order.SelectedContractor.IsVerified,
			LastLoginAt:     order.SelectedContractor.LastLoginAt,
			CreatedAt:       order.SelectedContractor.CreatedAt,
		}
	}

	return models.OrderResponse{
		ID:         order.ID,
		CustomerID: order.CustomerID,
		Customer: models.UserResponse{
			ID:              order.Customer.ID,
			Email:           order.Customer.Email,
			DisplayName:     order.Customer.DisplayName,
			Phone:           order.Customer.Phone,
			Role:            order.Customer.Role,
			Rating:          order.Customer.Rating,
			CompletedOrders: order.Customer.CompletedOrders,
			IsVerified:      order.Customer.IsVerified,
			LastLoginAt:     order.Customer.LastLoginAt,
			CreatedAt:       order.Customer.CreatedAt,
		},
		Title:                order.Title,
		Description:          order.Description,
		MaterialType:         order.MaterialType,
		Volume:               order.Volume,
		DeliveryAddress:      order.DeliveryAddress,
		PriceRangeMin:        order.PriceRangeMin,
		PriceRangeMax:        order.PriceRangeMax,
		Status:               order.Status,
		SelectedContractorID: order.SelectedContractorID,
		SelectedContractor:   selectedContractor,
		CreatedAt:            order.CreatedAt,
		UpdatedAt:            order.UpdatedAt,
	}
}
