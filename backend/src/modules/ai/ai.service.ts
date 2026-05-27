import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI, Content, Part } from '@google/generative-ai';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * Message format for AI conversations
 */
export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/**
 * AI Service
 * Manages Gemini AI integration with support for:
 * - Streaming responses (token-by-token)
 * - Conversation history/memory
 * - Usage tracking and logging
 */
@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private genAI: GoogleGenerativeAI;
  private modelName: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY', '');
    this.modelName = this.configService.get<string>('GEMINI_MODEL', 'gemini-2.0-flash');
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.logger.log(`🤖 AI Service initialized with model: ${this.modelName}`);
  }

  /**
   * Generate a streaming response from Gemini AI
   * Yields tokens one at a time for real-time streaming
   */
  async *generateStreamingResponse(
    messages: ChatMessage[],
    userId: string,
  ): AsyncGenerator<string> {
    const startTime = Date.now();
    let fullResponse = '';

    try {
      const model = this.genAI.getGenerativeModel({
        model: this.modelName,
        generationConfig: {
          temperature: 0.7,
          topP: 0.95,
          topK: 40,
          maxOutputTokens: 8192,
        },
      });

      // Convert messages to Gemini format
      const { history, latestMessage, systemInstruction } =
        this.formatMessagesForGemini(messages);

      // Start chat with history
      const chat = model.startChat({
        history,
        ...(systemInstruction && { systemInstruction }),
      });

      // Stream the response
      const result = await chat.sendMessageStream(latestMessage);

      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          fullResponse += text;
          yield text;
        }
      }

      // Log usage after successful completion
      const latencyMs = Date.now() - startTime;
      await this.logUsage(userId, fullResponse, latencyMs, 'success');
    } catch (error: any) {
      const latencyMs = Date.now() - startTime;
      this.logger.error(`AI generation error: ${error.message}`, error.stack);
      await this.logUsage(userId, '', latencyMs, 'error', error.message);
      throw error;
    }
  }

  /**
   * Generate a non-streaming response (for simple use cases)
   */
  async generateResponse(messages: ChatMessage[], userId: string): Promise<string> {
    const startTime = Date.now();

    try {
      const model = this.genAI.getGenerativeModel({
        model: this.modelName,
        generationConfig: {
          temperature: 0.7,
          topP: 0.95,
          topK: 40,
          maxOutputTokens: 8192,
        },
      });

      const { history, latestMessage, systemInstruction } =
        this.formatMessagesForGemini(messages);

      const chat = model.startChat({
        history,
        ...(systemInstruction && { systemInstruction }),
      });

      const result = await chat.sendMessage(latestMessage);
      const response = result.response.text();

      const latencyMs = Date.now() - startTime;
      await this.logUsage(userId, response, latencyMs, 'success');

      return response;
    } catch (error: any) {
      const latencyMs = Date.now() - startTime;
      this.logger.error(`AI generation error: ${error.message}`);
      await this.logUsage(userId, '', latencyMs, 'error', error.message);
      throw error;
    }
  }

  /**
   * Convert our message format to Gemini's expected format
   * Gemini uses 'user' and 'model' roles, and handles system instructions separately
   */
  private formatMessagesForGemini(messages: ChatMessage[]): {
    history: Content[];
    latestMessage: string;
    systemInstruction?: string;
  } {
    let systemInstruction: string | undefined;
    const conversationMessages: ChatMessage[] = [];

    for (const msg of messages) {
      if (msg.role === 'system') {
        systemInstruction = msg.content;
      } else {
        conversationMessages.push(msg);
      }
    }

    // The last user message is sent as the prompt
    const latestMessage = conversationMessages.pop()?.content || '';

    // Convert remaining messages to Gemini history format
    const history: Content[] = conversationMessages.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }] as Part[],
    }));

    return { history, latestMessage, systemInstruction };
  }

  /**
   * Log AI usage for monitoring and analytics
   */
  private async logUsage(
    userId: string,
    response: string,
    latencyMs: number,
    status: string,
    errorMessage?: string,
  ) {
    try {
      // Approximate token counts (rough estimation)
      const responseTokens = Math.ceil(response.length / 4);

      await this.prisma.aiUsageLog.create({
        data: {
          userId,
          model: this.modelName,
          responseTokens,
          totalTokens: responseTokens,
          latencyMs,
          status,
          errorMessage,
        },
      });
    } catch (error: any) {
      // Don't let logging failures affect the main flow
      this.logger.warn(`Failed to log AI usage: ${error.message}`);
    }
  }
}
