import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ContentService } from './content.service';
import { CreateContentDto } from '../../dtos/content/create-content.dto';
import { UpdateContentDto } from '../../dtos/content/update-content.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Platform } from '../../interfaces/enums';

@Controller('content')
@UseGuards(JwtAuthGuard)
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Post()
  async createContent(@Body() createContentDto: CreateContentDto, @Request() req) {
    return this.contentService.createContent(createContentDto, req.user.id);
  }

  @Get()
  async getAllContent(
    @Request() req,
    @Query('skip') skip?: number,
    @Query('take') take?: number,
  ) {
    return this.contentService.getAllContent(req.user.id, skip, take);
  }

  @Get(':id')
  async getContentById(@Param('id') id: string) {
    return this.contentService.getContentById(id);
  }

  @Put(':id')
  async updateContent(
    @Param('id') id: string,
    @Body() updateContentDto: UpdateContentDto,
  ) {
    return this.contentService.updateContent(id, updateContentDto);
  }

  @Delete(':id')
  async deleteContent(@Param('id') id: string) {
    return this.contentService.deleteContent(id);
  }

  @Get(':id/adaptations')
  async getContentAdaptations(@Param('id') id: string) {
    return this.contentService.getContentAdaptations(id);
  }

  @Get(':id/adaptations/:platform')
  async getContentAdaptation(
    @Param('id') id: string,
    @Param('platform') platform: Platform,
  ) {
    return this.contentService.getContentAdaptation(id, platform);
  }
}