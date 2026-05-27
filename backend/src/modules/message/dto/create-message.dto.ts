import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';
import { MessageRole } from '@prisma/client';

/**
 * DTO for creating a new message and triggering AI response
 */
export class CreateMessageDto {
  @IsString()
  @IsNotEmpty()
  chatId: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsOptional()
  @IsString()
  userId?: string;
}

/**
 * DTO for regenerating an AI response
 */
export class RegenerateMessageDto {
  @IsString()
  @IsNotEmpty()
  chatId: string;

  @IsString()
  @IsNotEmpty()
  messageId: string;

  @IsOptional()
  @IsString()
  userId?: string;
}
