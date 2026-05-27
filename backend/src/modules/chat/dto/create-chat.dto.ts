import { IsString, IsOptional, MaxLength } from 'class-validator';

/**
 * DTO for creating a new chat session
 */
export class CreateChatDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @IsString()
  userId: string;
}
