'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, User, Copy, Check, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MarkdownRenderer } from './markdown-renderer';
import { cn } from '@/lib/utils';
import type { Message } from '@/types';

interface MessageBubbleProps {
  message: Message;
  isStreaming?: boolean;
  streamedContent?: string;
  onRegenerate?: (messageId: string) => void;
  isLastAssistant?: boolean;
}

/**
 * Message Bubble Component
 * Renders a single chat message with:
 * - User/AI avatar
 * - Markdown content rendering
 * - Copy button
 * - Regenerate button (for assistant messages)
 * - Smooth entrance animation
 */
export function MessageBubble({
  message,
  isStreaming = false,
  streamedContent,
  onRegenerate,
  isLastAssistant = false,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const displayContent = isStreaming && streamedContent !== undefined
    ? streamedContent
    : message.content;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(displayContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Don't render empty messages (except during streaming)
  if (!displayContent && !isStreaming) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'group flex items-start gap-3 px-4 py-4 hover:bg-accent/30 transition-colors',
        isUser && 'flex-row-reverse',
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-primary/10 text-primary',
        )}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Message Content */}
      <div
        className={cn(
          'flex-1 min-w-0 max-w-[85%]',
          isUser && 'flex flex-col items-end',
        )}
      >
        {/* Message body */}
        <div
          className={cn(
            'rounded-2xl px-4 py-2.5',
            isUser
              ? 'bg-primary text-primary-foreground rounded-br-sm'
              : 'bg-muted rounded-bl-sm',
          )}
        >
          {isUser ? (
            <p className="text-sm whitespace-pre-wrap">{displayContent}</p>
          ) : (
            <MarkdownRenderer content={displayContent} />
          )}

          {/* Streaming cursor */}
          {isStreaming && (
            <span className="inline-block w-2 h-4 bg-primary/70 animate-pulse ml-0.5" />
          )}
        </div>

        {/* Actions (visible on hover) */}
        {!isStreaming && displayContent && (
          <div
            className={cn(
              'flex items-center gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity',
              isUser && 'flex-row-reverse',
            )}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-7 px-2 text-xs text-muted-foreground"
            >
              {copied ? (
                <Check className="h-3 w-3" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </Button>

            {/* Regenerate button for last assistant message */}
            {!isUser && isLastAssistant && onRegenerate && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRegenerate(message.id)}
                className="h-7 px-2 text-xs text-muted-foreground"
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Regenerate
              </Button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
