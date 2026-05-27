'use client';

import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { sendMessageStream, regenerateMessageStream } from '@/services/api';
import { useChatStore } from '@/store/chat-store';
import type { Message, StreamEvent } from '@/types';
import { generateId } from '@/lib/utils';

const DEFAULT_USER_ID = process.env.NEXT_PUBLIC_DEFAULT_USER_ID || 'anonymous';

/**
 * Hook: Send a message with streaming response
 * Handles optimistic updates and streaming token display
 */
export function useSendMessage() {
  const queryClient = useQueryClient();
  const {
    startStreaming,
    appendStreamToken,
    resetStreaming,
    addPendingMessage,
    clearPendingMessages,
    activeChatId,
  } = useChatStore();

  const sendMessage = useCallback(
    async (content: string, chatId: string) => {
      // Create optimistic user message
      const optimisticUserMsg: Message = {
        id: generateId(),
        chatId,
        role: 'user',
        content,
        createdAt: new Date().toISOString(),
      };

      // Create placeholder assistant message
      const optimisticAssistantMsg: Message = {
        id: generateId(),
        chatId,
        role: 'assistant',
        content: '',
        createdAt: new Date().toISOString(),
      };

      addPendingMessage(optimisticUserMsg);
      addPendingMessage(optimisticAssistantMsg);

      // Start streaming
      const controller = startStreaming();

      try {
        await sendMessageStream(
          { chatId, content, userId: DEFAULT_USER_ID },
          (event: StreamEvent) => {
            switch (event.type) {
              case 'token':
                appendStreamToken(event.data);
                break;
              case 'done':
                // Refetch chat data to get persisted messages
                queryClient.invalidateQueries({ queryKey: ['chat', chatId] });
                queryClient.invalidateQueries({ queryKey: ['chats'] });
                break;
              case 'error':
                console.error('Stream error:', event.data);
                break;
            }
          },
          controller.signal,
        );
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Send message error:', error);
        }
      } finally {
        resetStreaming();
        clearPendingMessages();
        // Final refetch to ensure UI is in sync
        queryClient.invalidateQueries({ queryKey: ['chat', chatId] });
        queryClient.invalidateQueries({ queryKey: ['chats'] });
      }
    },
    [
      addPendingMessage,
      appendStreamToken,
      clearPendingMessages,
      queryClient,
      resetStreaming,
      startStreaming,
    ],
  );

  return sendMessage;
}

/**
 * Hook: Regenerate an AI response
 */
export function useRegenerateMessage() {
  const queryClient = useQueryClient();
  const { startStreaming, appendStreamToken, resetStreaming, activeChatId } =
    useChatStore();

  const regenerate = useCallback(
    async (chatId: string, messageId: string) => {
      const controller = startStreaming();

      try {
        await regenerateMessageStream(
          { chatId, messageId, userId: DEFAULT_USER_ID },
          (event: StreamEvent) => {
            switch (event.type) {
              case 'token':
                appendStreamToken(event.data);
                break;
              case 'done':
                queryClient.invalidateQueries({ queryKey: ['chat', chatId] });
                break;
              case 'error':
                console.error('Regeneration error:', event.data);
                break;
            }
          },
          controller.signal,
        );
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Regenerate error:', error);
        }
      } finally {
        resetStreaming();
        queryClient.invalidateQueries({ queryKey: ['chat', chatId] });
      }
    },
    [appendStreamToken, queryClient, resetStreaming, startStreaming],
  );

  return regenerate;
}
