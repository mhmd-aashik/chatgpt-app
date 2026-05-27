'use client';

import { useEffect, useRef, useCallback } from 'react';

/**
 * Hook: Auto-scroll to bottom when new content arrives
 * Used for chat messages to keep the latest message visible
 */
export function useAutoScroll(dependencies: any[]) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const shouldAutoScroll = useRef(true);

  // Check if user has scrolled up (disable auto-scroll)
  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    shouldAutoScroll.current = isAtBottom;
  }, []);

  // Scroll to bottom
  const scrollToBottom = useCallback((smooth = true) => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: smooth ? 'smooth' : 'instant',
      });
    }
  }, []);

  // Auto-scroll when dependencies change
  useEffect(() => {
    if (shouldAutoScroll.current) {
      scrollToBottom();
    }
  }, dependencies);

  return { scrollRef, scrollToBottom, handleScroll };
}
