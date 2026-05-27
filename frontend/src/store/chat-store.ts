'use client';

import { create } from 'zustand';
import type { Message, StreamEvent } from '@/types';

/**
 * Chat Store Interface
 * Manages real-time chat state including streaming
 */
interface ChatState {
  // Active chat
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;

  // Streaming state
  isStreaming: boolean;
  streamedContent: string;
  abortController: AbortController | null;

  // Sidebar
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Messages for current chat (optimistic updates during streaming)
  pendingMessages: Message[];
  addPendingMessage: (message: Message) => void;
  clearPendingMessages: () => void;
  updatePendingAssistantContent: (content: string) => void;

  // Streaming actions
  startStreaming: () => AbortController;
  appendStreamToken: (token: string) => void;
  stopStreaming: () => void;
  resetStreaming: () => void;
}

/**
 * Zustand Store for Chat State
 * Handles real-time streaming state and UI controls
 */
export const useChatStore = create<ChatState>((set, get) => ({
  // ─── Active Chat ────────────────────────────────────────────────────────────
  activeChatId: null,
  setActiveChatId: (id) => set({ activeChatId: id }),

  // ─── Streaming ─────────────────────────────────────────────────────────────
  isStreaming: false,
  streamedContent: '',
  abortController: null,

  startStreaming: () => {
    const controller = new AbortController();
    set({
      isStreaming: true,
      streamedContent: '',
      abortController: controller,
    });
    return controller;
  },

  appendStreamToken: (token) => {
    set((state) => ({
      streamedContent: state.streamedContent + token,
    }));
  },

  stopStreaming: () => {
    const { abortController } = get();
    if (abortController) {
      abortController.abort();
    }
    set({
      isStreaming: false,
      abortController: null,
    });
  },

  resetStreaming: () => {
    set({
      isStreaming: false,
      streamedContent: '',
      abortController: null,
    });
  },

  // ─── Sidebar ───────────────────────────────────────────────────────────────
  isSidebarOpen: true,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebarOpen: (open) => set({ isSidebarOpen: open }),

  // ─── Pending Messages (optimistic UI) ──────────────────────────────────────
  pendingMessages: [],
  addPendingMessage: (message) =>
    set((state) => ({
      pendingMessages: [...state.pendingMessages, message],
    })),
  clearPendingMessages: () => set({ pendingMessages: [] }),
  updatePendingAssistantContent: (content) =>
    set((state) => ({
      pendingMessages: state.pendingMessages.map((msg) =>
        msg.role === 'assistant' && msg.content === ''
          ? { ...msg, content }
          : msg,
      ),
    })),
}));
