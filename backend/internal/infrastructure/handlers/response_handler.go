package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"stroymaterialy-backend/internal/infrastructure/db"
	"stroymaterialy-backend/internal/models"
)

type ResponseHandler struct {
	db *db.Database
}

func NewResponseHandler(db *db.Database) *ResponseHandler {
	return &ResponseHandler{db: db}
}

// GetResponses возвращает список откликов в зависимости от роли пользователя
func (h *ResponseHandler) GetResponses(c *gin.Context) {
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

	var responses []models.OrderResponseModel
	if user.Role == "contractor" {
		// Для исполнителя показываем только его отклики
		responses, err = h.db.GetResponsesByContractorID(userID.(string))
	} else {
		// Для заказчика показываем отклики на его заказы
		responses, err = h.db.GetResponsesByCustomerID(userID.(string))
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка получения откликов"})
		return
	}

	// Преобразуем отклики в формат для frontend
	responseResponses := make([]models.OrderResponseResponse, len(responses))
	for i, response := range responses {
		responseResponses[i] = toOrderResponseResponse(&response)
	}

	c.JSON(http.StatusOK, responseResponses)
}

// CreateResponse создает новый отклик
func (h *ResponseHandler) CreateResponse(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized", "message": "Пользователь не авторизован"})
		return
	}

	var request models.OrderResponseCreate
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "validation_error", "message": "Неверные данные отклика"})
		return
	}

	// Проверяем, что заказ существует и открыт
	order, err := h.db.GetOrderByID(request.OrderID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "not_found", "message": "Заказ не найден"})
		return
	}

	if order.Status != models.OrderStatusOpen {
		c.JSON(http.StatusBadRequest, gin.H{"error": "order_closed", "message": "Заказ больше не принимает отклики"})
		return
	}

	// Проверяем, что пользователь исполнитель
	user, err := h.db.GetUserByID(userID.(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка получения данных пользователя"})
		return
	}

	if user.Role != "contractor" {
		c.JSON(http.StatusForbidden, gin.H{"error": "forbidden", "message": "Только исполнители могут создавать отклики"})
		return
	}

	// Проверяем, что исполнитель еще не откликался на этот заказ
	existingResponse, _ := h.db.GetResponseByOrderAndContractor(request.OrderID, userID.(string))
	if existingResponse != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "already_responded", "message": "Вы уже откликнулись на этот заказ"})
		return
	}

	response := models.OrderResponseModel{
		OrderID:      request.OrderID,
		ContractorID: userID.(string),
		Price:        request.Price,
		Message:      request.Message,
		DeliveryTime: request.DeliveryTime,
		Status:       models.ResponseStatusPending,
	}

	if err := h.db.CreateResponse(&response); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка создания отклика"})
		return
	}

	// Загружаем отклик с данными исполнителя
	createdResponse, err := h.db.GetResponseByID(response.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка получения созданного отклика"})
		return
	}

	c.JSON(http.StatusCreated, toOrderResponseResponse(createdResponse))
}

// GetResponse возвращает отклик по ID
func (h *ResponseHandler) GetResponse(c *gin.Context) {
	responseID := c.Param("id")
	if responseID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "validation_error", "message": "ID отклика обязателен"})
		return
	}

	response, err := h.db.GetResponseByID(responseID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "not_found", "message": "Отклик не найден"})
		return
	}

	c.JSON(http.StatusOK, toOrderResponseResponse(response))
}

// GetResponsesByOrderID возвращает отклики для конкретного заказа
func (h *ResponseHandler) GetResponsesByOrderID(c *gin.Context) {
	orderID := c.Param("id")
	if orderID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "validation_error", "message": "ID заказа обязателен"})
		return
	}

	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized", "message": "Пользователь не авторизован"})
		return
	}

	// Проверяем, что заказ существует
	order, err := h.db.GetOrderByID(orderID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "not_found", "message": "Заказ не найден"})
		return
	}

	// Проверяем права доступа - только заказчик может видеть отклики на свой заказ
	if order.CustomerID != userID.(string) {
		c.JSON(http.StatusForbidden, gin.H{"error": "forbidden", "message": "Нет прав для просмотра откликов на этот заказ"})
		return
	}

	responses, err := h.db.GetResponsesByOrderID(orderID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database_error", "message": "Ошибка получения откликов"})
		return
	}

	// Преобразуем отклики в формат для frontend
	responseResponses := make([]models.OrderResponseResponse, len(responses))
	for i, response := range responses {
		responseResponses[i] = toOrderResponseResponse(&response)
	}

	c.JSON(http.StatusOK, responseResponses)
}

// toOrderResponseResponse преобразует OrderResponseModel в OrderResponseResponse для frontend
func toOrderResponseResponse(response *models.OrderResponseModel) models.OrderResponseResponse {
	return models.OrderResponseResponse{
		ID:           response.ID,
		OrderID:      response.OrderID,
		ContractorID: response.ContractorID,
		Contractor: models.UserResponse{
			ID:              response.Contractor.ID,
			Email:           response.Contractor.Email,
			DisplayName:     response.Contractor.DisplayName,
			Phone:           response.Contractor.Phone,
			Role:            response.Contractor.Role,
			Rating:          response.Contractor.Rating,
			CompletedOrders: response.Contractor.CompletedOrders,
			IsVerified:      response.Contractor.IsVerified,
			LastLoginAt:     response.Contractor.LastLoginAt,
			CreatedAt:       response.Contractor.CreatedAt,
		},
		Price:        response.Price,
		Message:      response.Message,
		DeliveryTime: response.DeliveryTime,
		Status:       response.Status,
		CreatedAt:    response.CreatedAt,
	}
}