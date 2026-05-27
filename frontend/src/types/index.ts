/**
 * Core type definitions for the AI Chat application
 */

// ─── Message Types ──────────────────────────────────────────────────────────────

export type MessageRole = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  chatId: string;
  role: MessageRole;
  content: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

// ─── Chat Types ─────────────────────────────────────────────────────────────────

export interface Chat {
  id: string;
  title: string;
  userId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  messages?: Message[];
  _count?: { messages: number };
}

export interface ChatListItem extends Chat {
  messages: Pick<Message, 'content' | 'role' | 'createdAt'>[];
}

// ─── API Request Types ──────────────────────────────────────────────────────────

export interface CreateChatRequest {
  title?: string;
  userId: string;
}

export interface SendMessageRequest {
  chatId: string;
  content: string;
  userId?: string;
}

export interface RegenerateMessageRequest {
  chatId: string;
  messageId: string;
  userId?: string;
}

// ─── API Response Types ─────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

// ─── SSE Event Types ────────────────────────────────────────────────────────────

export type StreamEventType = 'token' | 'done' | 'error' | 'message_id';

export interface StreamEvent {
  type: StreamEventType;
  data: string;
}

// ─── UI State Types ─────────────────────────────────────────────────────────────

export interface StreamingState {
  isStreaming: boolean;
  currentChatId: string | null;
  streamedContent: string;
  abortController: AbortController | null;
}
