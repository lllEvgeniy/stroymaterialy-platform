# СтройМатериалы Backend API

Backend API для платформы заказа и доставки строительных материалов, написанный на Go с использованием чистой архитектуры.

## 🏗️ Архитектура

Проект следует принципам чистой архитектуры:

```
backend/
├── cmd/api/           # Точка входа в приложение
├── config/            # Конфигурация
├── internal/          # Внутренние пакеты
│   ├── models/        # Модели данных
│   ├── infrastructure/ # Инфраструктурный слой
│   │   ├── db/        # База данных
│   │   ├── cache/     # Redis кэш
│   │   ├── handlers/  # HTTP обработчики
│   │   ├── middleware/ # Middleware
│   │   ├── service/   # Бизнес-логика
│   │   └── router/    # Маршрутизация
│   └── modules/       # Бизнес-модули
└── run/              # Инициализация приложения
```

## 🚀 Быстрый старт

### Предварительные требования

- Go 1.23+
- PostgreSQL 15+
- Redis 7+

### Установка

1. **Клонируйте репозиторий**
```bash
git clone <repository-url>
cd backend
```

2. **Установите зависимости**
```bash
go mod download
```

3. **Настройте переменные окружения**
```bash
cp env.example .env
# Отредактируйте .env файл под ваши настройки
```

4. **Запустите базу данных и Redis**
```bash
# Используя Docker
docker-compose up postgres redis -d

# Или локально
# PostgreSQL и Redis должны быть запущены
```

5. **Запустите приложение**
```bash
go run cmd/api/main.go
```

API будет доступен по адресу: `http://localhost:8080`

## 📋 API Endpoints

### Аутентификация
- `POST /api/v1/auth/register` - Регистрация пользователя
- `POST /api/v1/auth/login` - Вход в систему
- `POST /api/v1/auth/refresh` - Обновление токена

### Пользователи (требует аутентификации)
- `GET /api/v1/users/profile` - Получить профиль
- `PUT /api/v1/users/profile` - Обновить профиль

### Заказы (требует аутентификации)
- `GET /api/v1/orders` - Получить список заказов
- `POST /api/v1/orders` - Создать заказ
- `GET /api/v1/orders/:id` - Получить заказ по ID
- `PUT /api/v1/orders/:id` - Обновить заказ
- `DELETE /api/v1/orders/:id` - Удалить заказ

### Отклики (требует аутентификации)
- `GET /api/v1/responses` - Получить список откликов
- `POST /api/v1/responses` - Создать отклик
- `GET /api/v1/responses/:id` - Получить отклик по ID
- `PUT /api/v1/responses/:id` - Обновить отклик

### Системные
- `GET /health` - Проверка состояния сервиса
- `GET /` - Информация об API

## 🔧 Конфигурация

Основные настройки в файле `.env`:

```env
# Сервер
SERVER_PORT=8080
SERVER_HOST=0.0.0.0

# База данных
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=stroymaterialy

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET_KEY=your-secret-key
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=168h
```

## 🐳 Docker

### Сборка образа
```bash
docker build -t stroymaterialy-backend .
```

### Запуск с Docker Compose
```bash
docker-compose up backend
```

## 🧪 Тестирование

```bash
# Запуск всех тестов
go test ./...

# Запуск тестов с покрытием
go test -cover ./...

# Запуск бенчмарков
go test -bench=. ./...
```

## 📊 Мониторинг

- Health check: `GET /health`
- Логирование: структурированные логи
- Метрики: Prometheus метрики (планируется)

## 🔒 Безопасность

- JWT токены для аутентификации
- CORS настройки
- Валидация входных данных
- Хеширование паролей (bcrypt)
- Rate limiting (планируется)

## 📝 Логирование

Приложение использует структурированное логирование:

```go
log.Printf("Starting server on port %s", cfg.Server.Port)
```

## 🚀 Развертывание

### Production

1. **Настройте переменные окружения**
2. **Используйте HTTPS**
3. **Настройте мониторинг**
4. **Настройте backup базы данных**

### Docker Compose (Production)

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 🤝 Разработка

### Структура коммитов

```
feat: add user registration endpoint
fix: resolve database connection issue
docs: update API documentation
test: add unit tests for auth service
```

### Линтинг

```bash
# Проверка кода
golangci-lint run

# Форматирование
go fmt ./...
```

## 📚 Документация

- [API Documentation](http://localhost:8080/api/v1/docs)
- [Architecture Guide](./docs/architecture.md)
- [Deployment Guide](./docs/deployment.md)

## 🆘 Поддержка

При возникновении проблем:

1. Проверьте логи: `docker logs stroymaterialy-backend`
2. Проверьте состояние сервисов: `docker-compose ps`
3. Проверьте подключение к БД: `docker exec -it stroymaterialy-postgres psql -U postgres -d stroymaterialy`

## 📄 Лицензия

MIT License 