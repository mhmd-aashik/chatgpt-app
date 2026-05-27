'use client';

import React from 'react';
import { Sidebar } from '@/components/chat/sidebar';
import { ChatArea } from '@/components/chat/chat-area';
import { useChatStore } from '@/store/chat-store';
import { cn } from '@/lib/utils';

/**
 * Home Page
 * Main chat application layout with sidebar and chat area
 */
export default function HomePage() {
  const { isSidebarOpen } = useChatStore();

  return (
    <main className="flex h-screen w-full overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Chat Area */}
      <div
        className={cn(
          'flex-1 flex flex-col h-full overflow-hidden transition-all duration-300',
          isSidebarOpen ? 'md:ml-0' : 'ml-0',
        )}
      >
        <ChatArea />
      </div>
    </main>
  );
}
