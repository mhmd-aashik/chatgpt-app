'use client';

import React, { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useChatStore } from '@/store/chat-store';
import { useChat, useSendMessage, useRegenerateMessage } from '@/hooks';
import { useAutoScroll } from '@/hooks/use-auto-scroll';
import { MessageBubble } from './message-bubble';
import { ChatInput } from './chat-input';
import { EmptyState } from './empty-state';
import { TypingIndicator } from './typing-indicator';
import type { Message } from '@/types';

/**
 * Chat Area Component
 * Main chat interface showing messages and input
 * Handles streaming display and auto-scrolling
 */
export function ChatArea() {
  const {
    activeChatId,
    isStreaming,
    streamedContent,
    pendingMessages,
  } = useChatStore();

  const { data: chatData, isLoading } = useChat(activeChatId);
  const sendMessage = useSendMessage();
  const regenerateMessage = useRegenerateMessage();

  // Combine persisted messages with pending (optimistic) messages
  const messages: Message[] = React.useMemo(() => {
    const persisted = chatData?.messages || [];
    if (pendingMessages.length > 0 && isStreaming) {
      // During streaming, show persisted + pending messages
      return [...persisted, ...pendingMessages];
    }
    return persisted;
  }, [chatData?.messages, pendingMessages, isStreaming]);

  // Auto-scroll when messages change or during streaming
  const { scrollRef, handleScroll } = useAutoScroll([
    messages.length,
    streamedContent,
  ]);

  const handleSendMessage = (content: string) => {
    if (!activeChatId) return;
    sendMessage(content, activeChatId);
  };

  const handleRegenerate = (messageId: string) => {
    if (!activeChatId) return;
    regenerateMessage(activeChatId, messageId);
  };

  // Find the last assistant message for regenerate button
  const lastAssistantIdx = messages.reduce((lastIdx, msg, idx) => {
    return msg.role === 'assistant' ? idx : lastIdx;
  }, -1);

  // No active chat - show empty state
  if (!activeChatId) {
    return (
      <div className="flex flex-col h-full">
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto scrollbar-thin"
      >
        <div className="max-w-3xl mx-auto py-4">
          {isLoading ? (
            // Loading skeletons
            <div className="space-y-4 px-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
                    <div className="h-4 bg-muted animate-pulse rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : messages.length === 0 ? (
            <EmptyState />
          ) : (
            <AnimatePresence mode="popLayout">
              {messages.map((message, index) => {
                const isLastAssistant = index === lastAssistantIdx;
                const isStreamingThis =
                  isStreaming &&
                  message.role === 'assistant' &&
                  message.content === '' &&
                  index === messages.length - 1;

                return (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    isStreaming={isStreamingThis}
                    streamedContent={isStreamingThis ? streamedContent : undefined}
                    onRegenerate={handleRegenerate}
                    isLastAssistant={isLastAssistant && !isStreaming}
                  />
                );
              })}
            </AnimatePresence>
          )}

          {/* Typing indicator when streaming starts but no tokens yet */}
          {isStreaming && streamedContent === '' && pendingMessages.length === 0 && (
            <TypingIndicator />
          )}
        </div>
      </div>

      {/* Input */}
      <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
    </div>
  );
}
