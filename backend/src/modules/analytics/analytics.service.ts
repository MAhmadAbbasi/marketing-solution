import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Get analytics for a post
   */
  async getPostAnalytics(postId: string, startDate?: Date, endDate?: Date) {
    try {
      const analytics = await this.prisma.analyticsData.findMany({
        where: {
          postId,
          dataDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        orderBy: {
          dataDate: 'asc',
        },
      });

      return analytics;
    } catch (error) {
      this.logger.error(`Failed to get post analytics: ${error.message}`, error.stack);
      throw new Error(`Failed to get post analytics: ${error.message}`);
    }
  }

  /**
   * Get analytics for a campaign
   */
  async getCampaignAnalytics(campaignId: string, startDate?: Date, endDate?: Date) {
    try {
      const posts = await this.prisma.post.findMany({
        where: {
          campaignId,
        },
        select: {
          id: true,
        },
      });

      const postIds = posts.map(post => post.id);
      
      const analytics = await this.prisma.analyticsData.findMany({
        where: {
          postId: {
            in: postIds,
          },
          dataDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        orderBy: {
          dataDate: 'asc',
        },
      });

      return analytics;
    } catch (error) {
      this.logger.error(`Failed to get campaign analytics: ${error.message}`, error.stack);
      throw new Error(`Failed to get campaign analytics: ${error.message}`);
    }
  }

  /**
   * Get analytics summary for a user
   */
  async getUserAnalyticsSummary(userId: string, startDate?: Date, endDate?: Date) {
    try {
      const socialAccounts = await this.prisma.socialAccount.findMany({
        where: {
          userId,
        },
        select: {
          id: true,
        },
      });
      
      const accountIds = socialAccounts.map(account => account.id);
      
      const analytics = await this.prisma.analyticsData.groupBy({
        by: ['postId'],
        where: {
          socialAccountId: {
            in: accountIds,
          },
          dataDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        _sum: {
          impressions: true,
          likes: true,
          comments: true,
          shares: true,
          clicks: true,
          reach: true,
        },
      });
      
      // Calculate totals
      const totals = analytics.reduce((acc, curr) => {
        acc.impressions += curr._sum.impressions || 0;
        acc.likes += curr._sum.likes || 0;
        acc.comments += curr._sum.comments || 0;
        acc.shares += curr._sum.shares || 0;
        acc.clicks += curr._sum.clicks || 0;
        acc.reach += curr._sum.reach || 0;
        return acc;
      }, {
        impressions: 0,
        likes: 0,
        comments: 0,
        shares: 0,
        clicks: 0,
        reach: 0,
      });
      
      // Calculate engagement and CTR
      const interactions = totals.likes + totals.comments + totals.shares;
      const engagement = totals.impressions > 0 ? (interactions / totals.impressions) * 100 : 0;
      const ctr = totals.impressions > 0 && totals.clicks > 0 ? (totals.clicks / totals.impressions) * 100 : 0;
      
      return {
        ...totals,
        engagement,
        ctr,
        postCount: analytics.length,
      };
    } catch (error) {
      this.logger.error(`Failed to get user analytics summary: ${error.message}`, error.stack);
      throw new Error(`Failed to get user analytics summary: ${error.message}`);
    }
  }

  /**
   * Get dashboard analytics for a user
   */
  async getDashboardAnalytics(userId: string, startDate?: Date, endDate?: Date) {
    // Default to last 30 days if no dates provided
    const end = endDate || new Date();
    const start = startDate || new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

    try {
      // Get analytics summary
      const summary = await this.getUserAnalyticsSummary(userId, start, end);

      // Get accounts by platform
      const socialAccounts = await this.prisma.socialAccount.findMany({
        where: {
          userId,
        },
        select: {
          id: true,
          platform: true,
          accountName: true,
        },
      });

      // Get posts by platform
      const posts = await this.prisma.post.groupBy({
        by: ['platform'],
        where: {
          socialAccount: {
            userId,
          },
        },
        _count: {
          id: true,
        },
      });

      const postCounts = posts.reduce((acc, curr) => {
        acc[curr.platform] = curr._count.id;
        return acc;
      }, {});

      // Return combined dashboard data
      return {
        summary,
        postCounts,
        socialAccounts,
        period: {
          start,
          end,
        },
      };
    } catch (error) {
      this.logger.error(`Failed to get dashboard analytics: ${error.message}`, error.stack);
      throw new Error(`Failed to get dashboard analytics: ${error.message}`);
    }
  }

  /**
   * Collect analytics data for all posts
   * Runs every hour
   */
  @Cron(CronExpression.EVERY_HOUR)
  async collectAnalyticsData() {
    this.logger.log('Analytics data collection scheduled task running...');
    
    // In a real implementation, this would collect data from platform APIs
    // For now, we'll just log that it ran
    this.logger.log('Analytics collection completed');
  }
}