# NestJS Microservice Demo

A production-ready microservice architecture built with NestJS, featuring RabbitMQ for inter-service communication, PostgreSQL databases with Prisma ORM, and JWT authentication.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client                                   │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway (REST)                          │
│                    - JWT Authentication                          │
│                    - Request Routing                             │
│                    - Port: 3000                                  │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         RabbitMQ                                 │
│                    Message Broker                                │
│                    - Port: 5672                                  │
│                    - Management: 15672                           │
└───────────────┬─────────────────────────────┬───────────────────┘
                │                             │
                ▼                             ▼
┌───────────────────────────┐   ┌───────────────────────────┐
│      User Service         │   │     Order Service         │
│   - user_queue            │   │   - order_queue           │
│   - Prisma ORM            │   │   - Prisma ORM            │
└───────────────┬───────────┘   └───────────────┬───────────┘
                │                               │
                ▼                               ▼
┌───────────────────────────┐   ┌───────────────────────────┐
│    PostgreSQL (User DB)   │   │   PostgreSQL (Order DB)   │
│    - Port: 5433           │   │   - Port: 5434            │
└───────────────────────────┘   └───────────────────────────┘
```

## 🚀 Tech Stack

- **NestJS** - Progressive Node.js framework
- **RabbitMQ** - Message broker for inter-service communication
- **PostgreSQL** - Relational database
- **Prisma** - Next-generation ORM
- **JWT** - JSON Web Token authentication
- **Docker & Docker Compose** - Containerization
- **TypeScript** - Type-safe JavaScript

## 📁 Project Structure

```
microservice-demo/
├── api-gateway/              # REST API Gateway with JWT auth
│   ├── src/
│   │   ├── auth/             # Authentication module
│   │   ├── users/            # Users module (proxy to user-service)
│   │   ├── orders/           # Orders module (proxy to order-service)
│   │   └── rabbitmq/         # RabbitMQ configuration
│   ├── Dockerfile
│   └── .env
├── user-service/             # User microservice
│   ├── src/
│   │   ├── user/             # User module
│   │   └── prisma/           # Prisma database module
│   ├── prisma/
│   │   └── schema.prisma     # User database schema
│   ├── Dockerfile
│   └── .env
├── order-service/            # Order microservice
│   ├── src/
│   │   ├── order/            # Order module
│   │   └── prisma/           # Prisma database module
│   ├── prisma/
│   │   └── schema.prisma     # Order database schema
│   ├── Dockerfile
│   └── .env
├── docker-compose.yml        # Docker orchestration
└── README.md
```

## 🛠️ Prerequisites

- Node.js >= 20.x
- Docker & Docker Compose
- npm or yarn

## 🚀 Quick Start

### Option 1: Using Docker Compose (Recommended)

1. **Clone the repository and navigate to the project:**
   ```bash
   cd microservice-demo
   ```

2. **Start all services:**
   ```bash
   docker-compose up --build
   ```

3. **Wait for all services to be ready.** The API Gateway will be available at `http://localhost:3000`

### Option 2: Local Development

1. **Start infrastructure services:**
   ```bash
   docker-compose up rabbitmq postgres-user postgres-order -d
   ```

2. **Setup User Service:**
   ```bash
   cd user-service
   npm install
   npx prisma generate
   npx prisma migrate dev --name init
   npm run start:dev
   ```

3. **Setup Order Service (in a new terminal):**
   ```bash
   cd order-service
   npm install
   npx prisma generate
   npx prisma migrate dev --name init
   npm run start:dev
   ```

4. **Setup API Gateway (in a new terminal):**
   ```bash
   cd api-gateway
   npm install
   npm run start:dev
   ```

## 📡 API Endpoints

### Authentication

#### Register a new user
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2026-01-19T00:00:00.000Z"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Users (Protected - Requires JWT)

#### Get all users
```bash
GET /api/users
Authorization: Bearer <access_token>
```

### Orders (Protected - Requires JWT)

#### Get all orders
```bash
GET /api/orders
Authorization: Bearer <access_token>
```

#### Create an order
```bash
POST /api/orders
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "productName": "iPhone 15",
  "price": 999.99
}
```

#### Get my orders
```bash
GET /api/orders/my-orders
Authorization: Bearer <access_token>
```

## 🔧 Environment Variables

### API Gateway (.env)
```env
PORT=3000
RABBITMQ_URL=amqp://admin:admin123@localhost:5672
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRATION=3600s
```

### User Service (.env)
```env
DATABASE_URL=postgresql://postgres:postgres123@localhost:5433/user_db?schema=public
RABBITMQ_URL=amqp://admin:admin123@localhost:5672
```

### Order Service (.env)
```env
DATABASE_URL=postgresql://postgres:postgres123@localhost:5434/order_db?schema=public
RABBITMQ_URL=amqp://admin:admin123@localhost:5672
```

## 🐰 RabbitMQ Management

Access the RabbitMQ Management UI at: `http://localhost:15672`

- **Username:** admin
- **Password:** admin123

### Queues
- `user_queue` - User service commands
- `order_queue` - Order service commands

## 📊 Database Schemas

### User Service (user_db)
```prisma
model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  password  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Order Service (order_db)
```prisma
model Order {
  id          String   @id @default(uuid())
  productName String
  price       Float
  userId      String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## 🧪 Testing

### Run unit tests
```bash
# API Gateway
cd api-gateway && npm test

# User Service
cd user-service && npm test

# Order Service
cd order-service && npm test
```

### Run e2e tests
```bash
cd api-gateway && npm run test:e2e
```

## 📝 Message Patterns

### User Service
| Pattern | Description |
|---------|-------------|
| `{ cmd: 'create_user' }` | Create a new user |
| `{ cmd: 'find_user_by_email' }` | Find user by email |
| `{ cmd: 'get_all_users' }` | Get all users |
| `{ cmd: 'find_user_by_id' }` | Find user by ID |

### Order Service
| Pattern | Description |
|---------|-------------|
| `{ cmd: 'create_order' }` | Create a new order |
| `{ cmd: 'get_orders_by_user' }` | Get orders by user ID |
| `{ cmd: 'get_all_orders' }` | Get all orders |
| `{ cmd: 'get_order_by_id' }` | Get order by ID |

## 🔐 Security Considerations

1. **Change JWT Secret**: Update `JWT_SECRET` in production
2. **Database Passwords**: Use strong passwords in production
3. **RabbitMQ Credentials**: Update RabbitMQ admin credentials
4. **HTTPS**: Enable HTTPS in production
5. **Rate Limiting**: Consider adding rate limiting to the API Gateway

## 🚢 Production Deployment

1. Update all environment variables with production values
2. Use proper secrets management (e.g., HashiCorp Vault, AWS Secrets Manager)
3. Configure proper logging and monitoring
4. Set up health checks for all services
5. Configure proper backup strategies for databases

## 📈 Scaling

The microservice architecture allows independent scaling:

```bash
# Scale user service
docker-compose up --scale user-service=3 -d

# Scale order service
docker-compose up --scale order-service=3 -d
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is UNLICENSED.
