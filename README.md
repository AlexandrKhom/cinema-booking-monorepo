# Cinema Booking System - Monorepo

### 1. Клонирование и установка

```bash
npm install
```

### 2. Настройка окружения

```bash
cp env.example .env
```

### 3. Запуск инфраструктуры

```bash
npm run docker:up
```

### 4. Миграции и сиды

```bash
npm run migrate:auth:run
npm run migrate:tickets:run

npm run seed:all
```

### 5. Запуск сервисов

```bash
npm run start:all
```

## 📚 Технологии

- **Backend**: NestJS, TypeScript, Node.js 20+
- **Database**: PostgreSQL с TypeORM
- **Cache**: Redis
- **Message Queue**: Kafka + Zookeeper  
- **API**: GraphQL, gRPC, REST
- **Testing**: Jest
- **Monorepo**: Nx
- **Containerization**: Docker Compose
