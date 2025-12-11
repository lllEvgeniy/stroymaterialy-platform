package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"stroymaterialy-backend/config"
	"stroymaterialy-backend/internal/infrastructure/cache"
	"stroymaterialy-backend/internal/infrastructure/db"
	"stroymaterialy-backend/internal/infrastructure/handlers"
	"stroymaterialy-backend/internal/infrastructure/middleware"
	"stroymaterialy-backend/internal/infrastructure/router"
	"stroymaterialy-backend/internal/infrastructure/service"

	"github.com/gin-gonic/gin"
)

// @title СтройМатериалы API
// @version 1.0
// @description API для платформы заказа и доставки строительных материалов
// @host localhost:8080
// @BasePath /api/v1
func main() {
	// Загружаем конфигурацию
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	// Подключаемся к базе данных
	database, err := db.NewDatabase(cfg.Database)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer database.Close()

	// Подключаемся к Redis
	redisCache, err := cache.NewRedisCache(cfg.Redis)
	if err != nil {
		log.Fatalf("Failed to connect to Redis: %v", err)
	}
	defer redisCache.Close()

	// Инициализируем JWT сервис
	jwtService := service.NewJWTService(
		cfg.JWT.SecretKey,
		cfg.JWT.AccessExpiry,
		cfg.JWT.RefreshExpiry,
	)

	// Инициализируем middleware
	authMiddleware := middleware.NewAuthMiddleware(jwtService)

	// Инициализируем обработчики
	authHandler := handlers.NewAuthHandler(jwtService, database)
	orderHandler := handlers.NewOrderHandler(database)
	responseHandler := handlers.NewResponseHandler(database)

	// Настраиваем Gin
	gin.SetMode(gin.ReleaseMode)
	r := gin.New()

	// Middleware
	r.Use(gin.Logger())
	r.Use(gin.Recovery())
	r.Use(middleware.CORSMiddleware(cfg.CORS))

	// Настраиваем маршруты
	router.SetupRoutes(r, authHandler, authMiddleware, orderHandler, responseHandler)

	// Создаем HTTP сервер
	srv := &http.Server{
		Addr:    fmt.Sprintf("%s:%s", cfg.Server.Host, cfg.Server.Port),
		Handler: r,
	}

	// Запускаем сервер в горутине
	go func() {
		log.Printf("Starting server on port %s", cfg.Server.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Failed to start server: %v", err)
		}
	}()

	// Ждем сигнала для graceful shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server...")

	// Graceful shutdown
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Fatal("Server forced to shutdown:", err)
	}

	log.Println("Server exiting")
}
