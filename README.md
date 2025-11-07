# 🏗️ СтройМатериалы - Платформа заказа и доставки строительных материалов

Современная веб-платформа для заказа и доставки строительных материалов с красивым UI и мощным backend API.

## 🚀 Технологический стек

### Frontend
- **React 19** - Современный UI фреймворк
- **TypeScript** - Типизированный JavaScript
- **Vite** - Быстрый сборщик
- **Tailwind CSS** - Utility-first CSS фреймворк
- **Shadcn/ui** - Компоненты на основе Radix UI
- **React Router** - Клиентская маршрутизация
- **Framer Motion** - Анимации

### Backend
- **Go 1.23+** - Высокопроизводительный язык
- **Gin** - HTTP веб-фреймворк
- **GORM** - ORM для работы с БД
- **PostgreSQL** - Основная база данных
- **Redis** - Кэширование и сессии
- **JWT** - Аутентификация
- **Docker** - Контейнеризация

## 📁 Структура проекта

```
project/
├── frontend/          # React приложение
│   ├── src/
│   │   ├── components/  # UI компоненты
│   │   ├── pages/       # Страницы
│   │   └── ...
│   └── package.json
├── backend/           # Go API
│   ├── cmd/api/       # Точка входа
│   ├── internal/       # Внутренние пакеты
│   ├── config/         # Конфигурация
│   └── ...
├── docker-compose.yml # Docker Compose
└── README.md
```

## 🎨 Дизайн

Проект использует современный стиль **"Industrial Modern"**:

- **Цветовая палитра**: Стальные синие тона, строительный оранжевый
- **Типографика**: Inter + Playfair Display
- **Компоненты**: Карточки с backdrop-blur, градиенты
- **Анимации**: Плавные переходы и hover-эффекты

## 🚀 Быстрый старт

### Предварительные требования

- **Node.js 20+** (для frontend)
- **Go 1.23+** (для backend)
- **Docker & Docker Compose** (опционально)
- **PostgreSQL 15+** (для backend)
- **Redis 7+** (для backend)

### Вариант 1: Docker Compose (рекомендуется)

```bash
# Клонируйте репозиторий
git clone <repository-url>
cd stroymaterialy

# Запустите все сервисы
docker-compose up -d

# Проверьте статус
docker-compose ps
```

Приложение будет доступно:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **Health Check**: http://localhost:8080/health

### Вариант 2: Локальная разработка

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

#### Backend
```bash
cd backend
make setup
make dev
```

## 📋 Функциональность

### 👤 Пользователи
- **Регистрация/Вход** - JWT аутентификация
- **Профили** - Заказчики и исполнители
- **Роли** - Переключение между ролями

### 📦 Заказы
- **Создание заказов** - Строительные материалы
- **Управление статусами** - Открыт, в работе, завершен
- **Поиск и фильтрация** - По типу материала, цене

### 💼 Отклики
- **Предложения исполнителей** - Цены и условия
- **Выбор исполнителя** - Заказчиком
- **Статусы откликов** - Ожидает, принят, отклонен

### 🏗️ Материалы
- **Каталог материалов** - Песок, щебень, цемент и др.
- **Ценовые диапазоны** - Минимальная и максимальная цена
- **Объемы** - В кубических метрах

## 🔧 API Endpoints

### Аутентификация
```
POST /api/v1/auth/register  # Регистрация
POST /api/v1/auth/login     # Вход
POST /api/v1/auth/refresh   # Обновление токена
```

### Заказы
```
GET    /api/v1/orders       # Список заказов
POST   /api/v1/orders       # Создать заказ
GET    /api/v1/orders/:id   # Заказ по ID
PUT    /api/v1/orders/:id   # Обновить заказ
DELETE /api/v1/orders/:id   # Удалить заказ
```

### Отклики
```
GET  /api/v1/responses      # Список откликов
POST /api/v1/responses      # Создать отклик
GET  /api/v1/responses/:id  # Отклик по ID
PUT  /api/v1/responses/:id  # Обновить отклик
```

## 🛠️ Разработка

### Frontend команды
```bash
cd frontend
npm run dev          # Запуск в режиме разработки
npm run build        # Сборка для production
npm run lint         # Проверка кода
npm run test         # Запуск тестов
```

### Backend команды
```bash
cd backend
make help           # Показать все команды
make dev            # Запуск в режиме разработки
make build          # Сборка приложения
make test           # Запуск тестов
make lint           # Проверка кода
make docker-build   # Сборка Docker образа
```

## 🐳 Docker

### Сборка образов
```bash
# Frontend
docker build -t stroymaterialy-frontend ./frontend

# Backend
docker build -t stroymaterialy-backend ./backend
```

### Запуск с Docker Compose
```bash
# Все сервисы
docker-compose up -d

# Только база данных
docker-compose up postgres redis -d

# Логи
docker-compose logs -f
```

## 🔒 Безопасность

- **JWT токены** - Безопасная аутентификация
- **CORS** - Настройки для фронтенда
- **Валидация** - Проверка входных данных
- **Хеширование паролей** - bcrypt
- **Rate limiting** - Защита от DDoS

## 📊 Мониторинг

- **Health checks** - Проверка состояния сервисов
- **Логирование** - Структурированные логи
- **Метрики** - Prometheus (планируется)

## 🧪 Тестирование

```bash
# Frontend тесты
cd frontend && npm run test

# Backend тесты
cd backend && make test

# E2E тесты (планируется)
npm run test:e2e
```

## 📚 Документация

- [Frontend README](./frontend/README.md)
- [Backend README](./backend/README.md)
- [API Documentation](http://localhost:8080/api/v1/docs)
- [Architecture Guide](./docs/architecture.md)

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

## 🤝 Вклад в проект

1. **Fork репозитория**
2. **Создайте feature branch**
3. **Внесите изменения**
4. **Добавьте тесты**
5. **Создайте Pull Request**

### Структура коммитов

```
feat: add user registration
fix: resolve database connection issue
docs: update API documentation
test: add unit tests for auth service
```

## 🆘 Поддержка

При возникновении проблем:

1. **Проверьте логи**: `docker-compose logs`
2. **Проверьте статус**: `docker-compose ps`
3. **Создайте issue** в репозитории

## 📄 Лицензия

MIT License - см. файл [LICENSE](LICENSE)

## 🙏 Благодарности

- [Shadcn/ui](https://ui.shadcn.com/) - Компоненты
- [Tailwind CSS](https://tailwindcss.com/) - Стили
- [Gin](https://gin-gonic.com/) - Go веб-фреймворк
- [GORM](https://gorm.io/) - Go ORM

---

**СтройМатериалы** - Современная платформа для строительной индустрии! 🏗️✨ 