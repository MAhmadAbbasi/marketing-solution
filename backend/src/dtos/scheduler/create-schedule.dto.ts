import { IsArray, IsDateString, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Platform } from '../../interfaces/enums';

export class CreateScheduleDto {
  @IsString()
  @IsNotEmpty()
  contentId: string;

  @IsString()
  @IsOptional()
  campaignId?: string;

  @IsDateString()
  @IsNotEmpty()
  scheduledTime: Date;

  @IsArray()
  @IsNotEmpty()
  platforms: Platform[];
}