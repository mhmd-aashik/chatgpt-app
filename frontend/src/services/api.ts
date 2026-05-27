import type {
  Chat,
  ChatListItem,
  Message,
  CreateChatRequest,
  SendMessageRequest,
  RegenerateMessageRequest,
  ApiResponse,
  StreamEvent,
} from '@/types';

/**
 * Base API URL from environment
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

/**
 * Generic fetch wrapper with error handling
 */
async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API Error: ${response.status}`);
  }

  // Handle 204 No Content
  if (response.status === 204) return null as T;

  const json = await response.json();
  // If wrapped in ApiResponse, extract data
  return json.data !== undefined ? json.data : json;
}

// ─── Chat API ───────────────────────────────────────────────────────────────────

export const chatApi = {
  /** Get all chats for a user */
  getAll: (userId: string): Promise<ChatListItem[]> =>
    fetchApi(`/chats?userId=${userId}`),

  /** Get a single chat with messages */
  getById: (id: string): Promise<Chat & { messages: Message[] }> =>
    fetchApi(`/chats/${id}`),

  /** Create a new chat */
  create: (data: CreateChatRequest): Promise<Chat> =>
    fetchApi('/chats', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  /** Update chat title */
  update: (id: string, data: { title?: string }): Promise<Chat> =>
    fetchApi(`/chats/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  /** Delete a chat */
  delete: (id: string): Promise<void> =>
    fetchApi(`/chats/${id}`, { method: 'DELETE' }),
};

// ─── Message API ────────────────────────────────────────────────────────────────

export const messageApi = {
  /** Get all messages for a chat */
  getByChatId: (chatId: string): Promise<Message[]> =>
    fetchApi(`/messages/${chatId}`),

  /** Delete a message */
  delete: (id: string): Promise<void> =>
    fetchApi(`/messages/${id}`, { method: 'DELETE' }),
};

// ─── Streaming API ──────────────────────────────────────────────────────────────

/**
 * Send a message and receive streaming AI response via SSE
 * @param data - Message data
 * @param onEvent - Callback for each SSE event
 * @param signal - AbortSignal for cancellation (stop generation)
 */
export async function sendMessageStream(
  data: SendMessageRequest,
  onEvent: (event: StreamEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch(`${API_URL}/messages/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Stream error: ${response.status}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');

      // Keep the last potentially incomplete line in the buffer
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const event: StreamEvent = JSON.parse(line.slice(6));
            onEvent(event);
          } catch {
            // Skip malformed events
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * Regenerate AI response with streaming
 */
export async function regenerateMessageStream(
  data: RegenerateMessageRequest,
  onEvent: (event: StreamEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch(`${API_URL}/messages/regenerate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Regeneration error: ${response.status}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const event: StreamEvent = JSON.parse(line.slice(6));
            onEvent(event);
          } catch {
            // Skip malformed events
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
