'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatApi } from '@/services/api';
import type { CreateChatRequest } from '@/types';

const DEFAULT_USER_ID = process.env.NEXT_PUBLIC_DEFAULT_USER_ID || 'anonymous';

/**
 * Hook: Fetch all chats for the current user
 */
export function useChats() {
  return useQuery({
    queryKey: ['chats', DEFAULT_USER_ID],
    queryFn: () => chatApi.getAll(DEFAULT_USER_ID),
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Hook: Fetch a single chat with messages
 */
export function useChat(chatId: string | null) {
  return useQuery({
    queryKey: ['chat', chatId],
    queryFn: () => (chatId ? chatApi.getById(chatId) : null),
    enabled: !!chatId,
    staleTime: 10000,
  });
}

/**
 * Hook: Create a new chat
 */
export function useCreateChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data?: Partial<CreateChatRequest>) =>
      chatApi.create({
        userId: DEFAULT_USER_ID,
        title: data?.title || 'New Chat',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });
}

/**
 * Hook: Update a chat (title)
 */
export function useUpdateChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      chatApi.update(id, { title }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });
}

/**
 * Hook: Delete a chat
 */
export function useDeleteChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => chatApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });
}
