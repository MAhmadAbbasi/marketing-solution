import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import {
  PlatformConnector,
  SocialAccountCredentials,
  ContentPostDto,
  PostResult,
  AnalyticsData,
} from '../platform.interfaces';

@Injectable()
export class TikTokConnector implements PlatformConnector {
  private readonly logger = new Logger(TikTokConnector.name);
  private readonly apiUrl = 'https://open.tiktokapis.com/v2';
  private readonly businessApiUrl = 'https://business-api.tiktok.com/open_api/v1.3';

  constructor(private readonly configService: ConfigService) {}

  private get clientKey(): string {
    return this.configService.get<string>('TIKTOK_CLIENT_KEY') || '';
  }

  private get clientSecret(): string {
    return this.configService.get<string>('TIKTOK_CLIENT_SECRET') || '';
  }

  private get isDemoMode(): boolean {
    return this.clientKey === 'your_tiktok_client_key' || !this.clientKey || !this.clientSecret;
  }

  getAuthUrl(redirectUri: string): string {
    if (this.isDemoMode) {
      // Return a demo URL that will redirect back with a demo code
      return `${redirectUri}?code=demo_code_tiktok&state=tiktok_demo`;
    }

    const scopes = [
      'user.info.basic',
      'video.list',
      'video.upload',
      'video.publish',
      'business.profile',
      'business.video.publish',
    ].join(',');

    return `https://www.tiktok.com/v2/auth/authorize?client_key=${
      this.clientKey
    }&response_type=code&scope=${encodeURIComponent(
      scopes,
    )}&redirect_uri=${encodeURIComponent(redirectUri)}&state=tiktok`;
  }

  async handleAuthCallback(code: string, redirectUri: string): Promise<SocialAccountCredentials> {
    if (this.isDemoMode && code === 'demo_code_tiktok') {
      // Return demo credentials
      return {
        accessToken: 'demo_tiktok_access_token_' + Date.now(),
        refreshToken: 'demo_tiktok_refresh_token_' + Date.now(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        tokenType: 'bearer',
        platformUserId: 'demo_tiktok_user_456',
        platformUserName: 'Demo TikTok Creator',
        profileImageUrl: 'https://via.placeholder.com/150/FF0050/FFFFFF?text=TT',
        additionalData: {
          businessAccount: {
            id: 'demo_business_456',
            name: 'Demo TikTok Business'
          },
        },
      };
    }

    try {
      // Exchange code for access token
      const tokenResponse = await axios.post(
        `${this.apiUrl}/oauth/token`,
        {
          client_key: this.clientKey,
          client_secret: this.clientSecret,
          code,
          grant_type: 'authorization_code',
          redirect_uri: redirectUri,
        },
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      const { access_token, refresh_token, expires_in, open_id } = tokenResponse.data.data;
      const expiresAt = new Date(Date.now() + expires_in * 1000);

      // Get user data
      const userResponse = await axios.get(`${this.apiUrl}/user/info/`, {
        params: {
          fields: 'open_id,union_id,avatar_url,display_name',
        },
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      });

      const { avatar_url, display_name } = userResponse.data.data;

      // Get business account data if available
      let additionalData = {};
      try {
        const businessAccountResponse = await axios.get(
          `${this.businessApiUrl}/business/get/`,
          {
            headers: {
              'Access-Token': access_token,
            },
          },
        );

        additionalData = {
          businessAccount: businessAccountResponse.data.data,
        };
      } catch (error) {
        this.logger.warn('Error fetching TikTok business account', error);
      }

      return {
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresAt,
        platformUserId: open_id,
        platformUserName: display_name,
        profileImageUrl: avatar_url,
        additionalData,
      };
    } catch (error) {
      this.logger.error('Error during TikTok authentication', error);
      throw error;
    }
  }

  async refreshAccessToken(refreshToken: string): Promise<Partial<SocialAccountCredentials>> {
    try {
      const tokenResponse = await axios.post(
        `${this.apiUrl}/oauth/token`,
        {
          client_key: this.clientKey,
          client_secret: this.clientSecret,
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
        },
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      const { access_token, refresh_token, expires_in } = tokenResponse.data.data;
      const expiresAt = new Date(Date.now() + expires_in * 1000);

      return {
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresAt,
      };
    } catch (error) {
      this.logger.error('Error refreshing TikTok access token', error);
      throw error;
    }
  }

  async postContent(accountId: string, content: ContentPostDto): Promise<PostResult> {
    try {
      const account = await this.getAccountDetails(accountId);
      
      if (!account) {
        throw new Error(`Account with ID ${accountId} not found`);
      }

      const { accessToken, platformAccountId } = account;
      
      // TikTok requires videos for posting
      if (!content.mediaUrls || content.mediaUrls.length === 0) {
        throw new Error('TikTok requires at least one video file');
      }

      // Check if this is a video file
      const mediaUrl = content.mediaUrls[0];
      if (!this.isVideoUrl(mediaUrl)) {
        throw new Error('TikTok only supports video content');
      }

      // Step 1: Initialize upload
      const initUploadResponse = await axios.post(
        `${this.apiUrl}/video/init`,
        {
          source_info: {
            source: 'PULL_FROM_URL',
            video_url: mediaUrl,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      const uploadId = initUploadResponse.data.data.upload_id;

      // Step 2: Check upload status
      let uploadStatus = '';
      let attempts = 0;
      const maxAttempts = 10;

      while (uploadStatus !== 'READY' && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
        
        const statusResponse = await axios.post(
          `${this.apiUrl}/video/status`,
          {
            upload_id: uploadId,
          },
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );
        
        uploadStatus = statusResponse.data.data.status;
        attempts++;
        
        if (uploadStatus === 'FAILED') {
          throw new Error('Error uploading video to TikTok');
        }
      }

      if (uploadStatus !== 'READY') {
        throw new Error('Timeout waiting for video upload');
      }

      // Step 3: Publish video
      const publishResponse = await axios.post(
        `${this.apiUrl}/video/publish`,
        {
          upload_id: uploadId,
          title: content.text || '',
          privacy_level: 'PUBLIC',
          branded_content_type: 'ORGANIC',
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      const publishData = publishResponse.data.data;

      return {
        platformPostId: publishData.video_id,
        status: 'success',
        postUrl: `https://www.tiktok.com/@${publishData.video_owner}/video/${publishData.video_id}`,
        additionalData: publishData,
      };
    } catch (error) {
      this.logger.error(`Error posting to TikTok: ${error.message}`, error.stack);
      return {
        platformPostId: '',
        status: 'failed',
        error: error.message,
      };
    }
  }

  async getPostAnalytics(postId: string, metrics: string[]): Promise<AnalyticsData[]> {
    try {
      const account = await this.getPostAccount(postId);
      
      if (!account) {
        throw new Error(`Account for post ID ${postId} not found`);
      }

      const { accessToken, platformAccountId } = account;
      
      // Define metrics to fetch if not provided
      const defaultMetrics = ['video_view_count', 'like_count', 'comment_count', 'share_count'];
      const metricsToFetch = metrics.length > 0 ? metrics : defaultMetrics;
      
      const response = await axios.post(
        `${this.apiUrl}/video/data`,
        {
          video_ids: [postId],
          fields: metricsToFetch,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );
      
      if (!response.data.data.videos || response.data.data.videos.length === 0) {
        return [];
      }
      
      const videoData = response.data.data.videos[0];
      const now = new Date();
      
      return metricsToFetch.map(metric => ({
        metricName: metric,
        value: videoData[metric] || 0,
        timestamp: now,
        postId,
        platformSpecificId: postId,
      }));
    } catch (error) {
      this.logger.error(`Error getting TikTok post analytics: ${error.message}`, error.stack);
      return [];
    }
  }

  async getAccountAnalytics(accountId: string, startDate: Date, endDate: Date): Promise<AnalyticsData[]> {
    try {
      const account = await this.getAccountDetails(accountId);
      
      if (!account) {
        throw new Error(`Account with ID ${accountId} not found`);
      }

      const { accessToken, platformAccountId } = account;
      
      // Format dates for TikTok API (YYYY-MM-DD)
      const formatDate = (date: Date) => date.toISOString().split('T')[0];
      
      // For business accounts, use business API
      const response = await axios.get(
        `${this.businessApiUrl}/report/audience/get/`,
        {
          params: {
            advertiser_id: platformAccountId,
            start_date: formatDate(startDate),
            end_date: formatDate(endDate),
            metrics: JSON.stringify([
              'profile_visitor_count',
              'profile_view_count',
              'follower_count',
              'follower_num',
              'video_views_total',
              'engagement_rate',
            ]),
            granularity: 'DAY',
          },
          headers: {
            'Access-Token': accessToken,
          },
        },
      );
      
      const analyticsData: AnalyticsData[] = [];
      const data = response.data.data;
      
      if (!data || !data.list || data.list.length === 0) {
        return [];
      }
      
      for (const item of data.list) {
        const date = new Date(item.date);
        
        for (const metric of Object.keys(item.metrics)) {
          analyticsData.push({
            metricName: metric,
            value: item.metrics[metric],
            timestamp: date,
            platformSpecificId: platformAccountId,
          });
        }
      }
      
      return analyticsData;
    } catch (error) {
      this.logger.error(`Error getting TikTok account analytics: ${error.message}`, error.stack);
      return [];
    }
  }

  // Private helper methods
  private async getAccountDetails(accountId: string): Promise<{
    accessToken: string;
    platformAccountId: string;
  }> {
    // This would normally come from the database
    // Mocked for now - in reality, would query the social_accounts table
    return {
      accessToken: 'mock_token',
      platformAccountId: 'mock_platform_id',
    };
  }

  private async getPostAccount(postId: string): Promise<{
    accessToken: string;
    platformAccountId: string;
  }> {
    // This would normally come from the database
    // Mocked for now - in reality, would query the posts and social_accounts tables
    return {
      accessToken: 'mock_token',
      platformAccountId: 'mock_platform_id',
    };
  }

  private isVideoUrl(url: string): boolean {
    const videoExtensions = ['.mp4', '.mov', '.avi', '.wmv', '.flv', '.webm'];
    return videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
  }
}