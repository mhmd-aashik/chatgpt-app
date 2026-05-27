import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateChatDto, UpdateChatDto } from './dto';

/**
 * Chat Service
 * Handles business logic for chat sessions (CRUD operations)
 */
@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Create a new chat session
   */
  async create(createChatDto: CreateChatDto) {
    const chat = await this.prisma.chat.create({
      data: {
        title: createChatDto.title || 'New Chat',
        userId: createChatDto.userId,
      },
    });

    this.logger.debug(`Created chat: ${chat.id}`);
    return chat;
  }

  /**
   * Get all chats for a user (sorted by most recent)
   */
  async findAllByUser(userId: string) {
    return this.prisma.chat.findMany({
      where: { userId, isActive: true },
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          select: { content: true, role: true, createdAt: true },
        },
        _count: { select: { messages: true } },
      },
    });
  }

  /**
   * Get a single chat by ID with all messages
   */
  async findOne(id: string) {
    const chat = await this.prisma.chat.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!chat) {
      throw new NotFoundException(`Chat with ID "${id}" not found`);
    }

    return chat;
  }

  /**
   * Update chat metadata (title, active status)
   */
  async update(id: string, updateChatDto: UpdateChatDto) {
    await this.findOne(id); // Ensure exists

    return this.prisma.chat.update({
      where: { id },
      data: updateChatDto,
    });
  }

  /**
   * Soft delete a chat (mark as inactive)
   */
  async remove(id: string) {
    await this.findOne(id); // Ensure exists

    return this.prisma.chat.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * Hard delete a chat and all its messages
   */
  async hardDelete(id: string) {
    await this.findOne(id); // Ensure exists

    return this.prisma.chat.delete({
      where: { id },
    });
  }
}
