import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EncryptionService } from '../../common/encryption.service';
import { PlatformsService } from '../platforms/platforms.service';
import { Platform, PostStatus, ScheduleStatus } from '../../interfaces/enums';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly platformsService: PlatformsService,
    private readonly encryptionService: EncryptionService,
  ) {}

  /**
   * Create a new scheduled post
   */
  async createSchedule(data: any, userId: string) {
    try {
      return this.prisma.post.create({
        data: {
          socialAccountId: data.socialAccountId,
          platform: data.platform,
          contentId: data.contentId,
          scheduledPostId: data.scheduledPostId,
          status: 'PENDING',
        },
      });
    } catch (error) {
      this.logger.error(`Failed to create schedule: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get scheduled post by ID
   */
  async getScheduleById(id: string) {
    const schedule = await this.prisma.post.findUnique({
      where: { id },
      include: {
        socialAccount: true,
      },
    });

    if (!schedule) {
      throw new NotFoundException(`Schedule with ID ${id} not found`);
    }

    return schedule;
  }

  /**
   * Get all scheduled posts for a user
   */
  async getAllSchedules(userId: string, skip = 0, take = 10) {
    return this.prisma.post.findMany({
      where: {
        socialAccount: {
          userId: userId,
        },
        status: {
          in: [PostStatus.PENDING],
        },
      },
      include: {
        socialAccount: true,
        content: true,
      },
      skip,
      take,
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  /**
   * Delete a scheduled post
   */
  async deleteSchedule(id: string) {
    // Check if schedule exists
    await this.getScheduleById(id);

    return this.prisma.post.delete({
      where: { id },
    });
  }

  /**
   * Execute scheduled posts that are due
   * Runs every minute
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async executeScheduledPosts() {
    this.logger.log('Executing scheduled posts...');

    try {
      // Find all pending scheduled posts that are due
      const scheduledPosts = await this.prisma.post.findMany({
        where: {
          status: PostStatus.PENDING,
        },
        include: {
          socialAccount: true,
          content: true,
        },
      });

      this.logger.log(`Found ${scheduledPosts.length} posts to process`);

      for (const post of scheduledPosts) {
        try {
          const result = await this.postToPlatform(post);
          
          if (result.status === 'success') {
            // Update post status
            await this.prisma.post.update({
              where: { id: post.id },
              data: {
                status: PostStatus.PUBLISHED,
                platformPostId: result.platformPostId,
                postUrl: result.status === 'success' && 'postUrl' in result ? result.postUrl : null,
                postedAt: new Date(),
              },
            });
            
            this.logger.log(`Post ${post.id} published successfully`);
          } else {
            // Mark as failed
            await this.prisma.post.update({
              where: { id: post.id },
              data: {
                status: PostStatus.FAILED,
              },
            });
            
            this.logger.error(`Post ${post.id} failed: ${result.error}`);
          }
        } catch (error) {
          this.logger.error(
            `Failed to process post ${post.id}: ${error.message}`,
            error.stack,
          );

          // Mark as failed
          await this.prisma.post.update({
            where: { id: post.id },
            data: {
              status: PostStatus.FAILED,
            },
          });
        }
      }
    } catch (error) {
      this.logger.error(`Failed to execute scheduled posts: ${error.message}`, error.stack);
    }
  }

  /**
   * Post to a specific platform
   */
  private async postToPlatform(post: any) {
    try {
      // Decrypt tokens
      const accessToken = this.encryptionService.decrypt(post.socialAccount.accessToken);
      let refreshToken: string | undefined = undefined;
      if (post.socialAccount.refreshToken) {
        refreshToken = this.encryptionService.decrypt(post.socialAccount.refreshToken);
      }

      // Create content object for the platform service
      const content = {
        mediaUrls: post.mediaUrls,
        text: post.text,
        title: post.text?.split('\n')[0] || '',
        scheduledTime: post.scheduledTime,
        adaptationId: post.adaptationId,
        campaignId: post.campaignId,
        metadata: post.metadata,
      };

      // Post to the platform using the platforms service
      return this.platformsService.postContent(
        post.platform,
        post.socialAccount.accountId,
        content,
      );
    } catch (error) {
      this.logger.error(
        `Failed to post to ${post.platform} for post ${post.id}: ${error.message}`,
        error.stack,
      );
      return {
        platformPostId: '',
        status: 'failed',
        error: error.message,
      };
    }
  }
}