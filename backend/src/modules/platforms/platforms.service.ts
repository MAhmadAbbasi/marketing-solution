import { Injectable, Logger } from '@nestjs/common';
import { MetaConnector } from './meta/meta.connector';
import { TikTokConnector } from './tiktok/tiktok.connector';
import { LinkedInConnector } from './linkedin/linkedin.connector';
import { PlatformConnector, SocialAccountCredentials, ContentPostDto, PostResult, AnalyticsData } from './platform.interfaces';
import { Platform } from '../../interfaces/enums';

@Injectable()
export class PlatformsService {
  private readonly logger = new Logger(PlatformsService.name);

  constructor(
    private readonly metaConnector: MetaConnector,
    private readonly tiktokConnector: TikTokConnector,
    private readonly linkedinConnector: LinkedInConnector,
  ) {}

  /**
   * Get platform connector by platform type
   */
  getPlatformConnector(platform: Platform): PlatformConnector {
    switch (platform) {
      case Platform.FACEBOOK:
      case Platform.INSTAGRAM:
        return this.metaConnector;
      case Platform.TIKTOK:
        return this.tiktokConnector;
      case Platform.LINKEDIN:
        return this.linkedinConnector;
      default:
        throw new Error(`Unsupported platform: ${platform}`);
    }
  }

  /**
   * Get authorization URL for a specific platform
   */
  getAuthUrl(platform: Platform, redirectUri: string): string {
    const connector = this.getPlatformConnector(platform);
    return connector.getAuthUrl(redirectUri);
  }

  /**
   * Handle OAuth callback and get account credentials
   */
  async handleAuthCallback(
    platform: Platform,
    code: string,
    redirectUri: string,
  ): Promise<SocialAccountCredentials> {
    const connector = this.getPlatformConnector(platform);
    return connector.handleAuthCallback(code, redirectUri);
  }

  /**
   * Refresh access token for a platform account
   */
  async refreshAccessToken(
    platform: Platform,
    refreshToken: string,
  ): Promise<Partial<SocialAccountCredentials>> {
    const connector = this.getPlatformConnector(platform);
    return connector.refreshAccessToken(refreshToken);
  }

  /**
   * Post content to a platform
   */
  async postContent(
    platform: Platform,
    accountId: string,
    content: ContentPostDto,
  ): Promise<PostResult> {
    const connector = this.getPlatformConnector(platform);
    return connector.postContent(accountId, content);
  }

  /**
   * Get analytics for a specific post
   */
  async getPostAnalytics(
    platform: Platform,
    postId: string,
    metrics: string[],
  ): Promise<AnalyticsData[]> {
    const connector = this.getPlatformConnector(platform);
    return connector.getPostAnalytics(postId, metrics);
  }

  /**
   * Get analytics for a specific account
   */
  async getAccountAnalytics(
    platform: Platform,
    accountId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<AnalyticsData[]> {
    const connector = this.getPlatformConnector(platform);
    return connector.getAccountAnalytics(accountId, startDate, endDate);
  }
}