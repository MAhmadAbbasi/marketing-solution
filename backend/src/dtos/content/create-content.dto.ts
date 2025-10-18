import { IsArray, IsEnum, IsNotEmpty, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';
import { MediaType } from '../../interfaces/enums';

export class CreateContentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsNotEmpty()
  mediaUrls: string[];

  @IsEnum(MediaType)
  @IsNotEmpty()
  mediaType: MediaType;

  @IsArray()
  @IsOptional()
  hashtags?: string[];

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}