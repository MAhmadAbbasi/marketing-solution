import { IsArray, IsEnum, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';
import { MediaType } from '../../interfaces/enums';

export class UpdateContentDto {
  @IsString()
  @IsOptional()
  @MaxLength(255)
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsOptional()
  mediaUrls?: string[];

  @IsEnum(MediaType)
  @IsOptional()
  mediaType?: MediaType;

  @IsArray()
  @IsOptional()
  hashtags?: string[];

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}