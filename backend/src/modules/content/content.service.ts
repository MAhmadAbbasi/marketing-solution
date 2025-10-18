import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../common/storage.service';
import { Platform, MediaType } from '../../interfaces/enums';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';

@Injectable()
export class ContentService {
  private readonly logger = new Logger(ContentService.name);
  private readonly tempDir = path.join(os.tmpdir(), 'asentyx-media');

  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
  ) {
    // Ensure temp directory exists
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  /**
   * Create new content
   */
  async createContent(data: any, userId: string) {
    try {
      // Create content in database
      const content = await this.prisma.content.create({
        data: {
          title: data.title,
          description: data.description,
          mediaUrls: data.mediaUrls,
          mediaType: data.mediaType,
          metadata: data.metadata,
          // Connect to campaign if needed
          ...(data.campaignId ? {
            campaigns: {
              connect: [{ id: data.campaignId }]
            }
          } : {}),
        },
      });
      
      return content;
    } catch (error) {
      this.logger.error(`Failed to create content: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get all content items
   */
  async getAllContent(userId: string, skip = 0, take = 10) {
    return this.prisma.content.findMany({
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get content by ID
   */
  async getContentById(id: string) {
    const content = await this.prisma.content.findUnique({
      where: { id },
      include: {
        adaptations: true,
      },
    });
    
    if (!content) {
      throw new NotFoundException(`Content with ID ${id} not found`);
    }
    
    return content;
  }

  /**
   * Update content
   */
  async updateContent(id: string, data: any) {
    // Check if content exists
    await this.getContentById(id);
    
    return this.prisma.content.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete content
   */
  async deleteContent(id: string) {
    // Check if content exists
    await this.getContentById(id);
    
    return this.prisma.content.delete({
      where: { id },
    });
  }

  /**
   * Get adaptations for content
   */
  async getContentAdaptations(contentId: string) {
    // Check if content exists
    await this.getContentById(contentId);
    
    return this.prisma.contentAdaptation.findMany({
      where: { contentId },
    });
  }

  /**
   * Get specific adaptation for content
   */
  async getContentAdaptation(contentId: string, platform: Platform) {
    // Check if content exists
    await this.getContentById(contentId);
    
    const adaptation = await this.prisma.contentAdaptation.findFirst({
      where: {
        contentId,
        platform,
      },
    });
    
    if (!adaptation) {
      return null; // Return null instead of throwing an error
    }
    
    return adaptation;
  }
}