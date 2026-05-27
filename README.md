# AI Chat Application

A production-ready AI chat application similar to ChatGPT, built with a modern full-stack architecture.

## 🏗 Architecture

```
┌──────────────────┐     SSE Stream      ┌──────────────────┐     ┌─────────────┐
│                  │ ◀──────────────────── │                  │ ──▶ │   Gemini    │
│   Frontend       │                      │   Backend        │     │   AI API    │
│   (Next.js 15)   │ ──── REST API ──────▶ │   (NestJS)       │     └─────────────┘
│                  │                      │                  │
│   Port: 3000    │                      │   Port: 4000    │     ┌─────────────┐
│                  │                      │                  │ ──▶ │ PostgreSQL  │
└──────────────────┘                      └──────────────────┘     │   (Prisma)  │
                                                                    └─────────────┘
```

## ✨ Features

### AI Features
- 🤖 Gemini AI chat completion
- 📡 Streaming responses token-by-token via SSE
- 🧠 Conversation memory & context
- 💾 Chat history storage
- 🔄 Regenerate response
- ⏹️ Stop generation mid-stream
- 📝 Markdown & code block rendering
- 📋 Copy message button
- ⌨️ AI typing animation

### UI Features
- 🌙 Dark/Light mode
- 📱 Fully responsive (mobile-first)
- 🎨 ChatGPT-like clean interface
- 📂 Sidebar with chat history
- ✨ Smooth Framer Motion animations
- 🔍 Syntax highlighting for code
- 💀 Loading skeletons
- 📜 Auto-scroll to latest message
- 🗂️ Multiple chat sessions

### Backend Features
- 🏛️ Clean modular NestJS architecture
- 🗄️ PostgreSQL with Prisma ORM
- 🔒 Rate limiting & input validation
- 📊 AI usage logging & analytics
- 🐳 Docker support
- 🛡️ Helmet security headers
- 📝 Global exception handling

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 16+
- Gemini API Key ([Get one here](https://aistudio.google.com/app/apikey))

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your GEMINI_API_KEY and DATABASE_URL

npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run start:dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

### 3. Docker Setup (Alternative)

```bash
cd backend
docker-compose up -d  # Starts PostgreSQL
npx prisma migrate deploy
npm run start:dev

# In another terminal
cd frontend
npm run dev
```

## 📁 Project Structure

```
.
├── frontend/          # Next.js 15 + React 19 + TypeScript
│   ├── src/
│   │   ├── app/       # App Router pages
│   │   ├── components/ # UI components
│   │   ├── hooks/     # Custom hooks
│   │   ├── services/  # API layer
│   │   ├── store/     # Zustand state
│   │   ├── types/     # TypeScript types
│   │   ├── providers/ # Context providers
│   │   └── lib/       # Utilities
│   └── ...
├── backend/           # NestJS + Prisma + PostgreSQL
│   ├── src/
│   │   ├── modules/   # Feature modules
│   │   ├── common/    # Shared utilities
│   │   ├── config/    # App configuration
│   │   └── prisma/    # Database service
│   ├── prisma/        # Schema & migrations
│   └── ...
└── README.md
```

## 🛠 Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 15.1+ | React framework |
| React | 19.0+ | UI library |
| TypeScript | 5.7+ | Type safety |
| Tailwind CSS | 3.4+ | Styling |
| shadcn/ui | Latest | UI components |
| Zustand | 5.0+ | State management |
| TanStack Query | 5.62+ | Server state |
| Framer Motion | 11.15+ | Animations |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| NestJS | 11.0+ | API framework |
| Prisma | 6.2+ | ORM |
| PostgreSQL | 16+ | Database |
| Gemini AI | Latest | AI model |
| class-validator | 0.14+ | Validation |
| Helmet | 8.0+ | Security |
| Throttler | 6.0+ | Rate limiting |

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/chats` | Create new chat |
| `GET` | `/api/v1/chats?userId=` | List chats |
| `GET` | `/api/v1/chats/:id` | Get chat with messages |
| `PATCH` | `/api/v1/chats/:id` | Update chat |
| `DELETE` | `/api/v1/chats/:id` | Delete chat |
| `POST` | `/api/v1/messages/send` | Send message (SSE stream) |
| `POST` | `/api/v1/messages/regenerate` | Regenerate response (SSE) |
| `GET` | `/api/v1/messages/:chatId` | Get messages |
| `DELETE` | `/api/v1/messages/:id` | Delete message |

## 📄 License

MIT
