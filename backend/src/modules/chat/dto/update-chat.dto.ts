import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';

/**
 * DTO for updating a chat session
 */
export class UpdateChatDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
