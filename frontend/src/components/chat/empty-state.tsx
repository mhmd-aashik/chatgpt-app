'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Bot, Sparkles, Code, BookOpen } from 'lucide-react';

/**
 * Empty State Component
 * Shown when no chat is selected or a new chat has no messages
 * Provides helpful suggestions to get started
 */
export function EmptyState() {
  const suggestions = [
    {
      icon: <Code className="h-5 w-5" />,
      title: 'Write code',
      description: 'Help me build a REST API in Node.js',
    },
    {
      icon: <BookOpen className="h-5 w-5" />,
      title: 'Explain concepts',
      description: 'What is the difference between SQL and NoSQL?',
    },
    {
      icon: <Sparkles className="h-5 w-5" />,
      title: 'Creative ideas',
      description: 'Suggest a name for my new startup',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center justify-center h-full px-4"
    >
      {/* Logo / Hero */}
      <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-6">
        <Bot className="h-8 w-8 text-primary" />
      </div>

      <h1 className="text-2xl font-semibold mb-2">How can I help you today?</h1>
      <p className="text-muted-foreground text-center max-w-md mb-8">
        I can help you with coding, explanations, creative writing, and much more.
        Start a conversation below.
      </p>

      {/* Suggestion Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl w-full">
        {suggestions.map((suggestion, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex flex-col items-start gap-2 rounded-xl border bg-card p-4 hover:bg-accent/50 cursor-pointer transition-colors"
          >
            <div className="text-primary">{suggestion.icon}</div>
            <p className="text-sm font-medium">{suggestion.title}</p>
            <p className="text-xs text-muted-foreground">{suggestion.description}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
