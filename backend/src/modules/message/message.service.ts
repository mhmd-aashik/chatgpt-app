import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AiService, ChatMessage } from '../ai/ai.service';
import { CreateMessageDto, RegenerateMessageDto } from './dto';

/**
 * Message Service
 * Handles message CRUD and AI response generation
 * Supports both streaming and non-streaming responses
 */
@Injectable()
export class MessageService {
  private readonly logger = new Logger(MessageService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
  ) {}

  /**
   * Send a user message and get a streaming AI response
   * Returns an async generator that yields tokens
   */
  async *sendMessageStreaming(dto: CreateMessageDto): AsyncGenerator<{
    type: 'token' | 'done' | 'error' | 'message_id';
    data: string;
  }> {
    // Save the user message
    const userMessage = await this.prisma.message.create({
      data: {
        chatId: dto.chatId,
        role: 'user',
        content: dto.content,
      },
    });

    // Yield user message ID
    yield { type: 'message_id', data: userMessage.id };

    // Get conversation history for context
    const history = await this.getConversationHistory(dto.chatId);

    // Create placeholder for assistant message
    const assistantMessage = await this.prisma.message.create({
      data: {
        chatId: dto.chatId,
        role: 'assistant',
        content: '', // Will be updated after streaming completes
      },
    });

    yield { type: 'message_id', data: assistantMessage.id };

    let fullResponse = '';

    try {
      // Stream tokens from AI
      const userId = dto.userId || 'anonymous';
      const stream = this.aiService.generateStreamingResponse(history, userId);

      for await (const token of stream) {
        fullResponse += token;
        yield { type: 'token', data: token };
      }

      // Update the assistant message with full response
      await this.prisma.message.update({
        where: { id: assistantMessage.id },
        data: { content: fullResponse },
      });

      // Update chat title if this is the first exchange
      await this.maybeUpdateChatTitle(dto.chatId, dto.content);

      yield { type: 'done', data: assistantMessage.id };
    } catch (error: any) {
      this.logger.error(`Streaming error: ${error.message}`);

      // Clean up empty assistant message on error
      await this.prisma.message.delete({ where: { id: assistantMessage.id } });

      yield { type: 'error', data: error.message || 'AI generation failed' };
    }
  }

  /**
   * Regenerate an AI response for a specific message
   */
  async *regenerateResponse(dto: RegenerateMessageDto): AsyncGenerator<{
    type: 'token' | 'done' | 'error' | 'message_id';
    data: string;
  }> {
    // Delete the old assistant message
    await this.prisma.message.delete({ where: { id: dto.messageId } });

    // Get history up to the point before the deleted message
    const history = await this.getConversationHistory(dto.chatId);

    // Create new assistant message
    const assistantMessage = await this.prisma.message.create({
      data: {
        chatId: dto.chatId,
        role: 'assistant',
        content: '',
      },
    });

    yield { type: 'message_id', data: assistantMessage.id };

    let fullResponse = '';

    try {
      const userId = dto.userId || 'anonymous';
      const stream = this.aiService.generateStreamingResponse(history, userId);

      for await (const token of stream) {
        fullResponse += token;
        yield { type: 'token', data: token };
      }

      await this.prisma.message.update({
        where: { id: assistantMessage.id },
        data: { content: fullResponse },
      });

      yield { type: 'done', data: assistantMessage.id };
    } catch (error: any) {
      await this.prisma.message.delete({ where: { id: assistantMessage.id } });
      yield { type: 'error', data: error.message || 'Regeneration failed' };
    }
  }

  /**
   * Get all messages for a chat
   */
  async findByChatId(chatId: string) {
    return this.prisma.message.findMany({
      where: { chatId },
      orderBy: { createdAt: 'asc' },
    });
  }

  /**
   * Delete a specific message
   */
  async delete(id: string) {
    const message = await this.prisma.message.findUnique({ where: { id } });
    if (!message) throw new NotFoundException(`Message "${id}" not found`);
    return this.prisma.message.delete({ where: { id } });
  }

  /**
   * Get conversation history formatted for AI context
   */
  private async getConversationHistory(chatId: string): Promise<ChatMessage[]> {
    const messages = await this.prisma.message.findMany({
      where: { chatId },
      orderBy: { createdAt: 'asc' },
      select: { role: true, content: true },
    });

    return messages
      .filter((m) => m.content.length > 0) // Skip empty messages
      .map((m) => ({
        role: m.role as 'user' | 'assistant' | 'system',
        content: m.content,
      }));
  }

  /**
   * Auto-generate a chat title from the first user message
   */
  private async maybeUpdateChatTitle(chatId: string, userMessage: string) {
    const chat = await this.prisma.chat.findUnique({
      where: { id: chatId },
      include: { _count: { select: { messages: true } } },
    });

    // Only auto-title if this is a new chat (2 messages = user + assistant)
    if (chat && chat._count.messages <= 3 && chat.title === 'New Chat') {
      const title = userMessage.length > 50
        ? userMessage.substring(0, 50) + '...'
        : userMessage;

      await this.prisma.chat.update({
        where: { id: chatId },
        data: { title },
      });
    }
  }
}
