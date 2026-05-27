import { Module } from '@nestjs/common';
import { MessageController } from './message.controller';
import { MessageService } from './message.service';
import { AiModule } from '../ai/ai.module';

/**
 * Message Module
 * Manages individual messages within chats
 * Integrates with AI module for response generation
 */
@Module({
  imports: [AiModule],
  controllers: [MessageController],
  providers: [MessageService],
  exports: [MessageService],
})
export class MessageModule {}
