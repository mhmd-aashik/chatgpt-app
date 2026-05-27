import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateChatDto, UpdateChatDto } from './dto';

/**
 * Chat Controller
 * REST API endpoints for managing chat sessions
 *
 * Endpoints:
 * POST   /chats           - Create new chat
 * GET    /chats?userId=   - List user's chats
 * GET    /chats/:id       - Get single chat with messages
 * PATCH  /chats/:id       - Update chat title/status
 * DELETE /chats/:id       - Soft delete chat
 */
@Controller('chats')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createChatDto: CreateChatDto) {
    return this.chatService.create(createChatDto);
  }

  @Get()
  findAll(@Query('userId') userId: string) {
    return this.chatService.findAllByUser(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.chatService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateChatDto: UpdateChatDto) {
    return this.chatService.update(id, updateChatDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.chatService.remove(id);
  }
}
