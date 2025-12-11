package router

import (
	"stroymaterialy-backend/internal/infrastructure/handlers"
	"stroymaterialy-backend/internal/infrastructure/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine, authHandler *handlers.AuthHandler, authMiddleware *middleware.AuthMiddleware, orderHandler *handlers.OrderHandler, responseHandler *handlers.ResponseHandler) {
	// CORS middleware (более безопасные настройки)
	r.Use(func(c *gin.Context) {
		origin := c.Request.Header.Get("Origin")
		allowedOrigins := []string{"http://localhost:3000", "http://localhost:5173"} // Разрешенные домены
		
		isAllowed := false
		for _, allowedOrigin := range allowedOrigins {
			if origin == allowedOrigin {
				isAllowed = true
				break
			}
		}
		
		if isAllowed {
			c.Header("Access-Control-Allow-Origin", origin)
		}
		
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")
		c.Header("Access-Control-Allow-Credentials", "true")
		c.Header("Access-Control-Max-Age", "86400") // 24 часа

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})

	// API v1
	v1 := r.Group("/api/v1")
	{
		// Аутентификация
		auth := v1.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
			auth.POST("/refresh", authHandler.Refresh)
			auth.POST("/logout", authHandler.Logout)
		}

		// Тестовый endpoint
		v1.GET("/test", func(c *gin.Context) {
			c.JSON(200, gin.H{"message": "API работает!"})
		})

		// Защищенные роуты
		protected := v1.Group("/")
		protected.Use(authMiddleware.AuthMiddleware())
		{
			// Пользователи
			users := protected.Group("/users")
			{
				users.GET("/profile", authHandler.GetProfile)
				users.PUT("/profile", func(c *gin.Context) {
					// TODO: Implement update profile
					c.JSON(200, gin.H{"message": "Update profile endpoint"})
				})
			}

			// Заказы
			orders := protected.Group("/orders")
			{
				orders.GET("", orderHandler.GetOrders)
				orders.POST("", orderHandler.CreateOrder)
				orders.GET("/:id", orderHandler.GetOrder)
				orders.PUT("/:id", orderHandler.UpdateOrder)
				orders.DELETE("/:id", orderHandler.DeleteOrder)
			}

			// Отклики на заказы
			responses := protected.Group("/responses")
			{
				responses.GET("", responseHandler.GetResponses)
				responses.POST("", responseHandler.CreateResponse)
				responses.GET("/:id", responseHandler.GetResponse)
			}

			// Отклики для конкретного заказа
			orders.GET("/:id/responses", responseHandler.GetResponsesByOrderID)

			// Материалы
			materials := protected.Group("/materials")
			{
				materials.GET("", func(c *gin.Context) {
					// TODO: Implement get materials
					c.JSON(200, gin.H{"message": "Get materials endpoint"})
				})
			}
		}
	}

	// Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// Root endpoint
	r.GET("/", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"message": "СтройМатериалы API",
			"version": "1.0.0",
		})
	})
}
