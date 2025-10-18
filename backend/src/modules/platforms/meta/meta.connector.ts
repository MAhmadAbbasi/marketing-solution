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
export class MetaConnector implements PlatformConnector {
  private readonly logger = new Logger(MetaConnector.name);
  private readonly apiVersion = 'v18.0'; // Meta Graph API version
  private readonly baseUrl = `https://graph.facebook.com/${this.apiVersion}`;

  constructor(private readonly configService: ConfigService) {}

  private get appId(): string {
    const appId = this.configService.get<string>('META_APP_ID');
    return appId || '';
  }

  private get appSecret(): string {
    const appSecret = this.configService.get<string>('META_APP_SECRET');
    return appSecret || '';
  }

  private get isDemoMode(): boolean {
    return this.appId === 'your_meta_app_id' || !this.appId || !this.appSecret;
  }

  getAuthUrl(redirectUri: string): string {
    if (this.isDemoMode) {
      // Return a demo URL that will redirect back with a demo code
      return `${redirectUri}?code=demo_code_meta&state=meta_demo`;
    }

    const scopes = [
      'pages_show_list',
      'pages_read_engagement',
      'pages_manage_posts',
      'pages_manage_metadata',
      'instagram_basic',
      'instagram_content_publish',
      'instagram_manage_comments',
      'instagram_manage_insights',
    ].join(',');

    return `https://www.facebook.com/${this.apiVersion}/dialog/oauth?client_id=${this.appId}&redirect_uri=${encodeURIComponent(
      redirectUri,
    )}&scope=${encodeURIComponent(scopes)}&response_type=code`;
  }

  async handleAuthCallback(code: string, redirectUri: string): Promise<SocialAccountCredentials> {
    if (this.isDemoMode && code === 'demo_code_meta') {
      // Return demo credentials
      return {
        accessToken: 'demo_meta_access_token_' + Date.now(),
        expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
        tokenType: 'bearer',
        platformUserId: 'demo_meta_user_123',
        platformUserName: 'Demo Meta User',
        profileImageUrl: 'https://via.placeholder.com/150/4267B2/FFFFFF?text=Meta',
        additionalData: {
          pages: [
            {
              id: 'demo_page_123',
              name: 'Demo Business Page',
              access_token: 'demo_page_token_123',
              instagram_business_account: {
                id: 'demo_instagram_123'
              }
            }
          ],
        },
      };
    }

    try {
      // Exchange code for access token
      const tokenResponse = await axios.get(
        `${this.baseUrl}/oauth/access_token`,
        {
          params: {
            client_id: this.appId,
            client_secret: this.appSecret,
            redirect_uri: redirectUri,
            code,
          },
        },
      );

      const { access_token, expires_in } = tokenResponse.data;
      const expiresAt = new Date(Date.now() + expires_in * 1000);

      // Get long-lived token
      const longLivedTokenResponse = await axios.get(
        `${this.baseUrl}/oauth/access_token`,
        {
          params: {
            grant_type: 'fb_exchange_token',
            client_id: this.appId,
            client_secret: this.appSecret,
            fb_exchange_token: access_token,
          },
        },
      );

      const { access_token: longLivedToken, expires_in: longLivedExpiresIn } = longLivedTokenResponse.data;
      const longLivedExpiresAt = new Date(Date.now() + longLivedExpiresIn * 1000);

      // Get user data
      const userResponse = await axios.get(`${this.baseUrl}/me`, {
        params: {
          access_token: longLivedToken,
          fields: 'id,name,picture',
        },
      });

      const { id, name, picture } = userResponse.data;

      // Get pages data
      const pagesResponse = await axios.get(`${this.baseUrl}/me/accounts`, {
        params: {
          access_token: longLivedToken,
        },
      });

      // Store the pages data in additionalData for later use
      const additionalData = {
        pages: pagesResponse.data.data,
      };

      // Get Instagram business accounts if available
      try {
        for (const page of additionalData.pages) {
          const instagramResponse = await axios.get(
            `${this.baseUrl}/${page.id}`,
            {
              params: {
                fields: 'instagram_business_account',
                access_token: page.access_token,
              },
            },
          );
          
          if (instagramResponse.data.instagram_business_account) {
            page.instagram_business_account = instagramResponse.data.instagram_business_account;
          }
        }
      } catch (error) {
        this.logger.warn('Error fetching Instagram business accounts', error);
      }

      return {
        accessToken: longLivedToken,
        expiresAt: longLivedExpiresAt,
        tokenType: 'bearer',
        platformUserId: id,
        platformUserName: name,
        profileImageUrl: picture?.data?.url,
        additionalData,
      };
    } catch (error) {
      this.logger.error('Error during Meta authentication', error);
      throw error;
    }
  }

  async refreshAccessToken(refreshToken: string): Promise<Partial<SocialAccountCredentials>> {
    // Meta tokens don't have a refresh token, but we can check if the token is expired
    // and request a new long-lived token if needed using the stored token
    try {
      const tokenResponse = await axios.get(
        `${this.baseUrl}/oauth/access_token`,
        {
          params: {
            grant_type: 'fb_exchange_token',
            client_id: this.appId,
            client_secret: this.appSecret,
            fb_exchange_token: refreshToken, // Using the existing token as refresh token
          },
        },
      );

      const { access_token, expires_in } = tokenResponse.data;
      const expiresAt = new Date(Date.now() + expires_in * 1000);

      return {
        accessToken: access_token,
        expiresAt,
      };
    } catch (error) {
      this.logger.error('Error refreshing Meta access token', error);
      throw error;
    }
  }

  async postContent(accountId: string, content: ContentPostDto): Promise<PostResult> {
    try {
      const account = await this.getAccountDetails(accountId);
      
      if (!account) {
        throw new Error(`Account with ID ${accountId} not found`);
      }

      // Check if this is a Facebook page or Instagram account
      const { platformType, accessToken, platformAccountId } = account;
      
      if (platformType === 'facebook') {
        return this.postToFacebook(platformAccountId, accessToken, content);
      } else if (platformType === 'instagram') {
        return this.postToInstagram(platformAccountId, accessToken, content);
      } else {
        throw new Error(`Unsupported platform type: ${platformType}`);
      }
    } catch (error) {
      this.logger.error(`Error posting to Meta platform: ${error.message}`, error.stack);
      return {
        platformPostId: '',
        status: 'failed',
        error: error.message,
      };
    }
  }

  async getPostAnalytics(postId: string, metrics: string[]): Promise<AnalyticsData[]> {
    try {
      // Get post details to determine if Facebook or Instagram
      const postDetails = await this.getPostDetails(postId);
      
      if (postDetails.platform === 'facebook') {
        return this.getFacebookPostAnalytics(postId, postDetails.accessToken, metrics);
      } else if (postDetails.platform === 'instagram') {
        return this.getInstagramPostAnalytics(postId, postDetails.accessToken, metrics);
      } else {
        throw new Error(`Unsupported platform for post ID: ${postId}`);
      }
    } catch (error) {
      this.logger.error(`Error getting post analytics from Meta: ${error.message}`, error.stack);
      return [];
    }
  }

  async getAccountAnalytics(accountId: string, startDate: Date, endDate: Date): Promise<AnalyticsData[]> {
    try {
      const account = await this.getAccountDetails(accountId);
      
      if (!account) {
        throw new Error(`Account with ID ${accountId} not found`);
      }

      const { platformType, accessToken, platformAccountId } = account;
      
      if (platformType === 'facebook') {
        return this.getFacebookPageAnalytics(
          platformAccountId,
          accessToken,
          startDate,
          endDate,
        );
      } else if (platformType === 'instagram') {
        return this.getInstagramAccountAnalytics(
          platformAccountId,
          accessToken,
          startDate,
          endDate,
        );
      } else {
        throw new Error(`Unsupported platform type: ${platformType}`);
      }
    } catch (error) {
      this.logger.error(`Error getting account analytics from Meta: ${error.message}`, error.stack);
      return [];
    }
  }

  // Private helper methods
  private async getAccountDetails(accountId: string): Promise<{
    platformType: 'facebook' | 'instagram';
    accessToken: string;
    platformAccountId: string;
  }> {
    // This would normally come from the database
    // Mocked for now - in reality, would query the social_accounts table
    return {
      platformType: 'facebook', // or 'instagram'
      accessToken: 'mock_token',
      platformAccountId: 'mock_platform_id',
    };
  }

  private async getPostDetails(postId: string): Promise<{
    platform: 'facebook' | 'instagram';
    accessToken: string;
  }> {
    // This would normally come from the database
    // Mocked for now - in reality, would query the posts table
    return {
      platform: 'facebook', // or 'instagram'
      accessToken: 'mock_token',
    };
  }

  private async postToFacebook(pageId: string, accessToken: string, content: ContentPostDto): Promise<PostResult> {
    try {
      const postData: any = {};
      
      if (content.text) {
        postData.message = content.text;
      }
      
      // Handle different post types
      if (content.mediaUrls && content.mediaUrls.length > 0) {
        if (content.mediaUrls.length === 1) {
          // Single photo or video
          const mediaUrl = content.mediaUrls[0];
          if (this.isVideoUrl(mediaUrl)) {
            // Video post
            const uploadResponse = await this.uploadVideoToFacebook(pageId, accessToken, mediaUrl, content);
            return {
              platformPostId: uploadResponse.id,
              status: 'success',
              postUrl: `https://www.facebook.com/${uploadResponse.id}`,
            };
          } else {
            // Photo post
            postData.url = mediaUrl;
            const response = await axios.post(
              `${this.baseUrl}/${pageId}/photos`,
              null,
              {
                params: {
                  ...postData,
                  access_token: accessToken,
                },
              },
            );
            
            return {
              platformPostId: response.data.id,
              status: 'success',
              postUrl: `https://www.facebook.com/${response.data.post_id || response.data.id}`,
            };
          }
        } else {
          // Multiple photos
          const mediaAttachments = await Promise.all(
            content.mediaUrls.map(async (url) => {
              const response = await axios.post(
                `${this.baseUrl}/${pageId}/photos`,
                null,
                {
                  params: {
                    url,
                    published: false,
                    access_token: accessToken,
                  },
                },
              );
              return { media_fbid: response.data.id };
            }),
          );
          
          postData.attached_media = mediaAttachments;
          
          const response = await axios.post(
            `${this.baseUrl}/${pageId}/feed`,
            null,
            {
              params: {
                ...postData,
                access_token: accessToken,
              },
            },
          );
          
          return {
            platformPostId: response.data.id,
            status: 'success',
            postUrl: `https://www.facebook.com/${response.data.id}`,
          };
        }
      } else {
        // Text-only post
        const response = await axios.post(
          `${this.baseUrl}/${pageId}/feed`,
          null,
          {
            params: {
              ...postData,
              access_token: accessToken,
            },
          },
        );
        
        return {
          platformPostId: response.data.id,
          status: 'success',
          postUrl: `https://www.facebook.com/${response.data.id}`,
        };
      }
    } catch (error) {
      this.logger.error(`Error posting to Facebook: ${error.message}`, error.stack);
      return {
        platformPostId: '',
        status: 'failed',
        error: error.message,
      };
    }
  }

  private async postToInstagram(instagramAccountId: string, accessToken: string, content: ContentPostDto): Promise<PostResult> {
    try {
      if (!content.mediaUrls || content.mediaUrls.length === 0) {
        throw new Error('Instagram requires at least one media file');
      }

      const mediaUrl = content.mediaUrls[0];
      const caption = content.text || '';

      if (this.isVideoUrl(mediaUrl)) {
        // Handle video post
        return this.postVideoToInstagram(instagramAccountId, accessToken, mediaUrl, caption);
      } else {
        // Handle image post
        return this.postImageToInstagram(instagramAccountId, accessToken, mediaUrl, caption);
      }
    } catch (error) {
      this.logger.error(`Error posting to Instagram: ${error.message}`, error.stack);
      return {
        platformPostId: '',
        status: 'failed',
        error: error.message,
      };
    }
  }

  private async postImageToInstagram(instagramAccountId: string, accessToken: string, imageUrl: string, caption: string): Promise<PostResult> {
    try {
      // Step 1: Create a container
      const containerResponse = await axios.post(
        `${this.baseUrl}/${instagramAccountId}/media`,
        null,
        {
          params: {
            image_url: imageUrl,
            caption,
            access_token: accessToken,
          },
        },
      );

      const containerId = containerResponse.data.id;

      // Step 2: Publish the container
      const publishResponse = await axios.post(
        `${this.baseUrl}/${instagramAccountId}/media_publish`,
        null,
        {
          params: {
            creation_id: containerId,
            access_token: accessToken,
          },
        },
      );

      return {
        platformPostId: publishResponse.data.id,
        status: 'success',
        postUrl: `https://www.instagram.com/p/${publishResponse.data.id}`,
      };
    } catch (error) {
      this.logger.error(`Error posting image to Instagram: ${error.message}`, error.stack);
      return {
        platformPostId: '',
        status: 'failed',
        error: error.message,
      };
    }
  }

  private async postVideoToInstagram(instagramAccountId: string, accessToken: string, videoUrl: string, caption: string): Promise<PostResult> {
    try {
      // Step 1: Create a container
      const containerResponse = await axios.post(
        `${this.baseUrl}/${instagramAccountId}/media`,
        null,
        {
          params: {
            media_type: 'VIDEO',
            video_url: videoUrl,
            caption,
            access_token: accessToken,
          },
        },
      );

      const containerId = containerResponse.data.id;

      // Step 2: Check status until ready
      let status = '';
      let attempts = 0;
      const maxAttempts = 10;

      while (status !== 'FINISHED' && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
        
        const statusResponse = await axios.get(
          `${this.baseUrl}/${containerId}`,
          {
            params: {
              fields: 'status_code',
              access_token: accessToken,
            },
          },
        );
        
        status = statusResponse.data.status_code;
        attempts++;
        
        if (status === 'ERROR') {
          throw new Error('Error processing video for Instagram');
        }
      }

      if (status !== 'FINISHED') {
        throw new Error('Timeout waiting for video processing');
      }

      // Step 3: Publish the container
      const publishResponse = await axios.post(
        `${this.baseUrl}/${instagramAccountId}/media_publish`,
        null,
        {
          params: {
            creation_id: containerId,
            access_token: accessToken,
          },
        },
      );

      return {
        platformPostId: publishResponse.data.id,
        status: 'success',
        postUrl: `https://www.instagram.com/p/${publishResponse.data.id}`,
      };
    } catch (error) {
      this.logger.error(`Error posting video to Instagram: ${error.message}`, error.stack);
      return {
        platformPostId: '',
        status: 'failed',
        error: error.message,
      };
    }
  }

  private async uploadVideoToFacebook(pageId: string, accessToken: string, videoUrl: string, content: ContentPostDto): Promise<any> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/${pageId}/videos`,
        null,
        {
          params: {
            file_url: videoUrl,
            description: content.text || '',
            title: content.title || '',
            access_token: accessToken,
          },
        },
      );
      
      return response.data;
    } catch (error) {
      this.logger.error(`Error uploading video to Facebook: ${error.message}`, error.stack);
      throw error;
    }
  }

  private async getFacebookPostAnalytics(postId: string, accessToken: string, metrics: string[]): Promise<AnalyticsData[]> {
    try {
      // Default metrics if none provided
      const defaultMetrics = [
        'post_impressions',
        'post_engaged_users',
        'post_reactions_by_type_total',
        'post_clicks',
      ];
      
      const metricsToFetch = metrics.length > 0 ? metrics : defaultMetrics;
      
      const response = await axios.get(
        `${this.baseUrl}/${postId}/insights`,
        {
          params: {
            metric: metricsToFetch.join(','),
            access_token: accessToken,
          },
        },
      );
      
      return response.data.data.map(metric => ({
        metricName: metric.name,
        value: metric.values[0].value,
        timestamp: new Date(metric.values[0].end_time),
        postId,
        platformSpecificId: postId,
      }));
    } catch (error) {
      this.logger.error(`Error getting Facebook post analytics: ${error.message}`, error.stack);
      return [];
    }
  }

  private async getInstagramPostAnalytics(postId: string, accessToken: string, metrics: string[]): Promise<AnalyticsData[]> {
    try {
      // Default metrics if none provided
      const defaultMetrics = [
        'impressions',
        'reach',
        'engagement',
        'saved',
      ];
      
      const metricsToFetch = metrics.length > 0 ? metrics : defaultMetrics;
      
      const response = await axios.get(
        `${this.baseUrl}/${postId}/insights`,
        {
          params: {
            metric: metricsToFetch.join(','),
            access_token: accessToken,
          },
        },
      );
      
      return response.data.data.map(metric => ({
        metricName: metric.name,
        value: metric.values[0].value,
        timestamp: new Date(metric.values[0].end_time),
        postId,
        platformSpecificId: postId,
      }));
    } catch (error) {
      this.logger.error(`Error getting Instagram post analytics: ${error.message}`, error.stack);
      return [];
    }
  }

  private async getFacebookPageAnalytics(pageId: string, accessToken: string, startDate: Date, endDate: Date): Promise<AnalyticsData[]> {
    try {
      const metrics = [
        'page_impressions',
        'page_engaged_users',
        'page_fan_adds',
        'page_views_total',
      ];
      
      const period = 'day';
      
      const response = await axios.get(
        `${this.baseUrl}/${pageId}/insights`,
        {
          params: {
            metric: metrics.join(','),
            period,
            since: Math.floor(startDate.getTime() / 1000),
            until: Math.floor(endDate.getTime() / 1000),
            access_token: accessToken,
          },
        },
      );
      
      const analyticsData: AnalyticsData[] = [];
      
      for (const metric of response.data.data) {
        for (const value of metric.values) {
          analyticsData.push({
            metricName: metric.name,
            value: typeof value.value === 'object' ? JSON.stringify(value.value) : value.value,
            timestamp: new Date(value.end_time),
            platformSpecificId: pageId,
          });
        }
      }
      
      return analyticsData;
    } catch (error) {
      this.logger.error(`Error getting Facebook page analytics: ${error.message}`, error.stack);
      return [];
    }
  }

  private async getInstagramAccountAnalytics(instagramAccountId: string, accessToken: string, startDate: Date, endDate: Date): Promise<AnalyticsData[]> {
    try {
      const metrics = [
        'impressions',
        'reach',
        'profile_views',
        'follower_count',
      ];
      
      const period = 'day';
      
      const response = await axios.get(
        `${this.baseUrl}/${instagramAccountId}/insights`,
        {
          params: {
            metric: metrics.join(','),
            period,
            since: Math.floor(startDate.getTime() / 1000),
            until: Math.floor(endDate.getTime() / 1000),
            access_token: accessToken,
          },
        },
      );
      
      const analyticsData: AnalyticsData[] = [];
      
      for (const metric of response.data.data) {
        for (const value of metric.values) {
          analyticsData.push({
            metricName: metric.name,
            value: typeof value.value === 'object' ? JSON.stringify(value.value) : value.value,
            timestamp: new Date(value.end_time),
            platformSpecificId: instagramAccountId,
          });
        }
      }
      
      return analyticsData;
    } catch (error) {
      this.logger.error(`Error getting Instagram account analytics: ${error.message}`, error.stack);
      return [];
    }
  }

  private isVideoUrl(url: string): boolean {
    const videoExtensions = ['.mp4', '.mov', '.avi', '.wmv', '.flv', '.webm'];
    return videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
  }
}