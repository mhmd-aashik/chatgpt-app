# AI Chat Frontend

A production-ready ChatGPT-like UI built with **Next.js 15**, **React 19**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, and **Framer Motion**.

## 🏗 Architecture

```
frontend/
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── layout.tsx        # Root layout with providers
│   │   ├── page.tsx          # Main chat page
│   │   └── globals.css       # Global styles & CSS variables
│   ├── components/
│   │   ├── chat/             # Chat-specific components
│   │   │   ├── sidebar.tsx       # Chat list sidebar
│   │   │   ├── chat-area.tsx     # Main message area
│   │   │   ├── chat-input.tsx    # Auto-resize input
│   │   │   ├── message-bubble.tsx # Message with avatar
│   │   │   ├── markdown-renderer.tsx # Markdown + syntax highlighting
│   │   │   ├── typing-indicator.tsx  # AI typing dots
│   │   │   └── empty-state.tsx   # No messages state
│   │   └── ui/              # Reusable UI primitives (shadcn)
│   ├── hooks/               # Custom React hooks
│   │   ├── use-chats.ts     # TanStack Query for chats
│   │   ├── use-messages.ts  # Streaming message hooks
│   │   └── use-auto-scroll.ts # Auto-scroll hook
│   ├── lib/                 # Utility functions
│   ├── providers/           # React context providers
│   ├── services/            # API service layer
│   ├── store/               # Zustand state management
│   └── types/               # TypeScript type definitions
├── public/                  # Static assets
├── Dockerfile               # Production Docker image
└── tailwind.config.ts       # Tailwind configuration
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- Backend API running on port 4000

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## ✨ Features

- **ChatGPT-like UI** - Clean, modern interface with sidebar navigation
- **Real-time Streaming** - Token-by-token AI response display via SSE
- **Dark/Light Mode** - Theme toggle with system preference detection
- **Markdown Rendering** - Full GFM support with syntax highlighting
- **Code Blocks** - Syntax highlighting for 100+ languages with copy button
- **Responsive Design** - Mobile-first responsive layout
- **Smooth Animations** - Framer Motion for entrance/exit animations
- **Auto-scroll** - Smart scroll that stops when user scrolls up
- **Stop Generation** - Cancel AI response mid-stream
- **Regenerate** - Re-generate the last AI response
- **Loading States** - Skeleton loading and typing indicators
- **Optimistic Updates** - Instant UI feedback before server confirms
- **Chat Management** - Create, delete, and switch between chats

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:4000/api/v1` |
| `NEXT_PUBLIC_DEFAULT_USER_ID` | Default user ID (dev mode) | `anonymous` |

## 📦 Tech Stack

| Technology | Purpose |
|------------|---------|
| Next.js 15 | React framework with App Router |
| React 19 | UI library |
| TypeScript | Type safety |
| Tailwind CSS | Utility-first styling |
| shadcn/ui | Accessible UI components |
| Zustand | Client state management |
| TanStack Query | Server state management |
| Framer Motion | Animations |
| react-markdown | Markdown rendering |
| react-syntax-highlighter | Code highlighting |
| next-themes | Dark/Light mode |
| Lucide React | Icons |

## 🧪 Commands

```bash
# Development
npm run dev

# Production build
npm run build

# Start production server
npm start

# Type checking
npm run type-check

# Linting
npm run lint
```

## 🐳 Docker

```bash
# Build image
docker build -t ai-chat-frontend .

# Run container
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://backend:4000/api/v1 ai-chat-frontend
```

## 🎨 Theming

The app uses CSS custom properties for theming. Colors are defined in `globals.css` and consumed by Tailwind. To customize:

1. Edit the CSS variables in `src/app/globals.css`
2. Both light and dark themes are fully customizable
3. The theme system uses the `class` strategy for Tailwind dark mode

## 📝 Component Guidelines

- **One component per file** - Each component has its own file
- **Feature-based structure** - Components grouped by feature
- **Reusable hooks** - Shared logic extracted into custom hooks
- **TypeScript strict** - Full type safety across the codebase
- **Accessible** - Built on Radix UI primitives for accessibility
