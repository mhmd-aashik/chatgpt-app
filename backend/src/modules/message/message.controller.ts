import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Res,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { MessageService } from './message.service';
import { CreateMessageDto, RegenerateMessageDto } from './dto';

/**
 * Message Controller
 * REST API endpoints for messages with SSE streaming support
 *
 * Endpoints:
 * POST   /messages/send        - Send message & stream AI response (SSE)
 * POST   /messages/regenerate  - Regenerate AI response (SSE)
 * GET    /messages/:chatId     - Get all messages for a chat
 * DELETE /messages/:id         - Delete a message
 */
@Controller('messages')
export class MessageController {
  private readonly logger = new Logger(MessageController.name);

  constructor(private readonly messageService: MessageService) {}

  /**
   * Send a user message and stream the AI response via SSE
   * Client should use EventSource or fetch with streaming
   */
  @Post('send')
  async sendMessage(
    @Body() createMessageDto: CreateMessageDto,
    @Res() res: Response,
  ) {
    // Set SSE headers for streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    try {
      const stream = this.messageService.sendMessageStreaming(createMessageDto);

      for await (const event of stream) {
        // Send each event in SSE format
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      }
    } catch (error: any) {
      this.logger.error(`SSE stream error: ${error.message}`);
      res.write(`data: ${JSON.stringify({ type: 'error', data: error.message })}\n\n`);
    } finally {
      res.end();
    }
  }

  /**
   * Regenerate an AI response for a message via SSE
   */
  @Post('regenerate')
  async regenerateMessage(
    @Body() regenerateDto: RegenerateMessageDto,
    @Res() res: Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    try {
      const stream = this.messageService.regenerateResponse(regenerateDto);

      for await (const event of stream) {
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      }
    } catch (error: any) {
      this.logger.error(`Regeneration stream error: ${error.message}`);
      res.write(`data: ${JSON.stringify({ type: 'error', data: error.message })}\n\n`);
    } finally {
      res.end();
    }
  }

  /**
   * Get all messages for a chat
   */
  @Get(':chatId')
  findByChatId(@Param('chatId') chatId: string) {
    return this.messageService.findByChatId(chatId);
  }

  /**
   * Delete a specific message
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string) {
    return this.messageService.delete(id);
  }
}
