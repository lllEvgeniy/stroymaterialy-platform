.PHONY: help build run test clean docker-build docker-run

# Переменные
APP_NAME=stroymaterialy-backend
MAIN_PATH=./cmd/api
BUILD_DIR=./build

# Цвета для вывода
GREEN=\033[0;32m
YELLOW=\033[1;33m
NC=\033[0m # No Color

help: ## Показать справку
	@echo "$(GREEN)Доступные команды:$(NC)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "$(YELLOW)%-20s$(NC) %s\n", $$1, $$2}'

build: ## Собрать приложение
	@echo "$(GREEN)Сборка приложения...$(NC)"
	@mkdir -p $(BUILD_DIR)
	go build -o $(BUILD_DIR)/$(APP_NAME) $(MAIN_PATH)

run: ## Запустить приложение
	@echo "$(GREEN)Запуск приложения...$(NC)"
	go run $(MAIN_PATH)

dev: ## Запустить в режиме разработки
	@echo "$(GREEN)Запуск в режиме разработки...$(NC)"
	@if [ ! -f .env ]; then cp env.example .env; fi
	go run $(MAIN_PATH)

test: ## Запустить тесты
	@echo "$(GREEN)Запуск тестов...$(NC)"
	go test -v ./...

test-coverage: ## Запустить тесты с покрытием
	@echo "$(GREEN)Запуск тестов с покрытием...$(NC)"
	go test -coverprofile=coverage.out ./...
	go tool cover -html=coverage.out

lint: ## Проверить код линтером
	@echo "$(GREEN)Проверка кода...$(NC)"
	@if command -v golangci-lint >/dev/null 2>&1; then \
		golangci-lint run; \
	else \
		echo "$(YELLOW)golangci-lint не установлен. Установите: go install github.com/golangci/golangci-lint/cmd/golangci-lint@latest$(NC)"; \
	fi

fmt: ## Форматировать код
	@echo "$(GREEN)Форматирование кода...$(NC)"
	go fmt ./...

deps: ## Установить зависимости
	@echo "$(GREEN)Установка зависимостей...$(NC)"
	go mod download
	go mod tidy

clean: ## Очистить сборку
	@echo "$(GREEN)Очистка...$(NC)"
	rm -rf $(BUILD_DIR)
	rm -f coverage.out

docker-build: ## Собрать Docker образ
	@echo "$(GREEN)Сборка Docker образа...$(NC)"
	docker build -t $(APP_NAME) .

docker-run: ## Запустить в Docker
	@echo "$(GREEN)Запуск в Docker...$(NC)"
	docker run -p 8080:8080 --env-file .env $(APP_NAME)

docker-compose-up: ## Запустить с Docker Compose
	@echo "$(GREEN)Запуск с Docker Compose...$(NC)"
	docker-compose up -d

docker-compose-down: ## Остановить Docker Compose
	@echo "$(GREEN)Остановка Docker Compose...$(NC)"
	docker-compose down

docker-compose-logs: ## Показать логи Docker Compose
	@echo "$(GREEN)Логи Docker Compose...$(NC)"
	docker-compose logs -f

setup: ## Настройка проекта
	@echo "$(GREEN)Настройка проекта...$(NC)"
	@if [ ! -f .env ]; then cp env.example .env; fi
	go mod download
	go mod tidy

install-tools: ## Установить инструменты разработки
	@echo "$(GREEN)Установка инструментов...$(NC)"
	go install github.com/golangci/golangci-lint/cmd/golangci-lint@latest
	go install github.com/swaggo/swag/cmd/swag@latest

generate-docs: ## Генерировать документацию API
	@echo "$(GREEN)Генерация документации...$(NC)"
	@if command -v swag >/dev/null 2>&1; then \
		swag init -g cmd/api/main.go; \
	else \
		echo "$(YELLOW)swag не установлен. Установите: go install github.com/swaggo/swag/cmd/swag@latest$(NC)"; \
	fi

# Команды для разработки
dev-setup: setup install-tools ## Полная настройка для разработки
	@echo "$(GREEN)Настройка завершена!$(NC)"

dev-start: dev ## Запуск для разработки (алиас)

# Команды для production
prod-build: ## Сборка для production
	@echo "$(GREEN)Сборка для production...$(NC)"
	CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o $(BUILD_DIR)/$(APP_NAME) $(MAIN_PATH)

prod-run: prod-build ## Сборка и запуск для production
	@echo "$(GREEN)Запуск production версии...$(NC)"
	./$(BUILD_DIR)/$(APP_NAME) 