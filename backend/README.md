# AI Chat Backend

Production-ready backend for the AI Chat application built with **NestJS**, **Prisma**, **PostgreSQL**, and **Gemini AI**.

## 🏗 Architecture

```
backend/
├── src/
│   ├── common/              # Shared utilities, filters, interceptors
│   │   ├── dto/             # Common DTOs (pagination, etc.)
│   │   ├── filters/         # Exception filters
│   │   └── interceptors/    # Response interceptors
│   ├── config/              # App configuration
│   ├── modules/
│   │   ├── ai/             # Gemini AI integration
│   │   ├── chat/           # Chat sessions CRUD
│   │   └── message/        # Messages + streaming
│   ├── prisma/             # Database service
│   ├── app.module.ts       # Root module
│   └── main.ts             # Entry point
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts             # Seed data
├── docker-compose.yml      # Docker setup
├── Dockerfile              # Production image
└── .env.example            # Environment template
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 16+
- Gemini API Key ([Get one here](https://aistudio.google.com/app/apikey))

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your GEMINI_API_KEY

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Seed the database
npm run prisma:seed

# Start development server
npm run start:dev
```

### Docker Setup

```bash
# Start PostgreSQL and backend
docker-compose up -d

# Run migrations
npx prisma migrate deploy
```

## 📡 API Documentation

### Base URL
```
http://localhost:4000/api/v1
```

### Endpoints

#### Chats
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/chats` | Create new chat |
| GET | `/chats?userId=<id>` | List user's chats |
| GET | `/chats/:id` | Get chat with messages |
| PATCH | `/chats/:id` | Update chat title |
| DELETE | `/chats/:id` | Delete chat |

#### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/messages/send` | Send message (SSE stream) |
| POST | `/messages/regenerate` | Regenerate AI response (SSE) |
| GET | `/messages/:chatId` | Get chat messages |
| DELETE | `/messages/:id` | Delete message |

### SSE Streaming Format

The `/messages/send` endpoint returns Server-Sent Events:

```
data: {"type":"message_id","data":"uuid-of-user-message"}
data: {"type":"message_id","data":"uuid-of-assistant-message"}
data: {"type":"token","data":"Hello"}
data: {"type":"token","data":" world"}
data: {"type":"token","data":"!"}
data: {"type":"done","data":"uuid-of-assistant-message"}
```

Event types:
- `message_id` - IDs of created messages
- `token` - Individual AI response tokens
- `done` - Stream complete
- `error` - Error occurred

### Request/Response Examples

**Create Chat:**
```json
POST /api/v1/chats
{
  "title": "My Chat",
  "userId": "user-uuid"
}
```

**Send Message (triggers AI stream):**
```json
POST /api/v1/messages/send
{
  "chatId": "chat-uuid",
  "content": "What is TypeScript?",
  "userId": "user-uuid"
}
```

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `4000` |
| `API_PREFIX` | API route prefix | `api/v1` |
| `DATABASE_URL` | PostgreSQL connection string | - |
| `GEMINI_API_KEY` | Google Gemini API key | - |
| `GEMINI_MODEL` | AI model to use | `gemini-2.0-flash` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` |
| `THROTTLE_TTL` | Rate limit window (ms) | `60000` |
| `THROTTLE_LIMIT` | Max requests per window | `100` |

## 🧪 Testing

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📝 Database Commands

```bash
# Create a migration
npx prisma migrate dev --name <name>

# Deploy migrations (production)
npx prisma migrate deploy

# Open Prisma Studio (GUI)
npx prisma studio

# Reset database
npx prisma migrate reset
```

## 🔒 Security Features

- Helmet.js for HTTP security headers
- Rate limiting (configurable)
- Input validation with class-validator
- CORS protection
- Global exception handling
- Non-root Docker user
