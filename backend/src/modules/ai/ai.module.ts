import { Module } from '@nestjs/common';
import { AiService } from './ai.service';

/**
 * AI Module
 * Handles all AI-related functionality including:
 * - Gemini API integration
 * - Streaming response generation
 * - Token tracking and usage logging
 */
@Module({
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
