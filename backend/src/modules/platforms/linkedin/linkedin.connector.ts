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
export class LinkedInConnector implements PlatformConnector {
  private readonly logger = new Logger(LinkedInConnector.name);
  private readonly apiUrl = 'https://api.linkedin.com/v2';
  private readonly marketingApiUrl = 'https://api.linkedin.com/v2/adAnalyticsV2';

  constructor(private readonly configService: ConfigService) {}

  private get clientId(): string {
    return this.configService.get<string>('LINKEDIN_CLIENT_ID') || '';
  }

  private get clientSecret(): string {
    return this.configService.get<string>('LINKEDIN_CLIENT_SECRET') || '';
  }

  private get isDemoMode(): boolean {
    return this.clientId === 'your_linkedin_client_id' || !this.clientId || !this.clientSecret;
  }

  getAuthUrl(redirectUri: string): string {
    if (this.isDemoMode) {
      // Return a demo URL that will redirect back with a demo code
      return `${redirectUri}?code=demo_code_linkedin&state=linkedin_demo`;
    }

    const scopes = [
      'r_liteprofile',
      'r_emailaddress',
      'w_member_social',
      'w_organization_social',
      'rw_organization_admin',
      'r_organization_social',
    ].join(' ');

    return `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${
      this.clientId
    }&redirect_uri=${encodeURIComponent(redirectUri)}&state=linkedin&scope=${encodeURIComponent(
      scopes,
    )}`;
  }

  async handleAuthCallback(code: string, redirectUri: string): Promise<SocialAccountCredentials> {
    if (this.isDemoMode && code === 'demo_code_linkedin') {
      // Return demo credentials
      return {
        accessToken: 'demo_linkedin_access_token_' + Date.now(),
        refreshToken: 'demo_linkedin_refresh_token_' + Date.now(),
        expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
        tokenType: 'bearer',
        platformUserId: 'demo_linkedin_user_789',
        platformUserName: 'Demo LinkedIn Professional',
        profileImageUrl: 'https://via.placeholder.com/150/0077B5/FFFFFF?text=LI',
        additionalData: {
          organizations: [
            {
              id: 'demo_org_789',
              name: 'Demo LinkedIn Company',
              logoUrl: 'https://via.placeholder.com/100/0077B5/FFFFFF?text=CO'
            }
          ],
        },
      };
    }

    try {
      // Exchange code for access token
      const tokenResponse = await axios.post(
        'https://www.linkedin.com/oauth/v2/accessToken',
        null,
        {
          params: {
            grant_type: 'authorization_code',
            code,
            redirect_uri: redirectUri,
            client_id: this.clientId,
            client_secret: this.clientSecret,
          },
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      const { access_token, expires_in, refresh_token } = tokenResponse.data;
      const expiresAt = new Date(Date.now() + expires_in * 1000);

      // Get user profile data
      const profileResponse = await axios.get(`${this.apiUrl}/me`, {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      });

      const { id, localizedFirstName, localizedLastName } = profileResponse.data;

      // Get profile picture
      const pictureResponse = await axios.get(
        `${this.apiUrl}/me?projection=(id,profilePicture(displayImage~:playableStreams))`,
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        },
      );

      let profileImageUrl: string | undefined = undefined;
      if (
        pictureResponse.data.profilePicture &&
        pictureResponse.data.profilePicture['displayImage~'] &&
        pictureResponse.data.profilePicture['displayImage~'].elements &&
        pictureResponse.data.profilePicture['displayImage~'].elements.length > 0
      ) {
        profileImageUrl =
          pictureResponse.data.profilePicture['displayImage~'].elements[0].identifiers[0].identifier;
      }

      // Get organization pages if available
      let additionalData = {};
      try {
        const organizationsResponse = await axios.get(
          `${this.apiUrl}/organizationAcls?q=roleAssignee&role=ADMINISTRATOR`,
          {
            headers: {
              Authorization: `Bearer ${access_token}`,
            },
          },
        );

        if (
          organizationsResponse.data.elements &&
          organizationsResponse.data.elements.length > 0
        ) {
          const organizationIds = organizationsResponse.data.elements.map(
            (element: any) => element.organization,
          );

          const organizationsDetailsPromises = organizationIds.map((orgUrn: string) => {
            const organizationId = orgUrn.split(':').pop();
            return axios.get(`${this.apiUrl}/organizations/${organizationId}`, {
              headers: {
                Authorization: `Bearer ${access_token}`,
              },
            });
          });

          const organizationsDetails = await Promise.all(organizationsDetailsPromises);
          additionalData = {
            organizations: organizationsDetails.map(response => response.data),
          };
        }
      } catch (error) {
        this.logger.warn('Error fetching LinkedIn organization pages', error);
      }

      return {
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresAt,
        platformUserId: id,
        platformUserName: `${localizedFirstName} ${localizedLastName}`,
        profileImageUrl,
        additionalData,
      };
    } catch (error) {
      this.logger.error('Error during LinkedIn authentication', error);
      throw error;
    }
  }

  async refreshAccessToken(refreshToken: string): Promise<Partial<SocialAccountCredentials>> {
    try {
      const tokenResponse = await axios.post(
        'https://www.linkedin.com/oauth/v2/accessToken',
        null,
        {
          params: {
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
            client_id: this.clientId,
            client_secret: this.clientSecret,
          },
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      const { access_token, expires_in, refresh_token: new_refresh_token } = tokenResponse.data;
      const expiresAt = new Date(Date.now() + expires_in * 1000);

      return {
        accessToken: access_token,
        refreshToken: new_refresh_token,
        expiresAt,
      };
    } catch (error) {
      this.logger.error('Error refreshing LinkedIn access token', error);
      throw error;
    }
  }

  async postContent(accountId: string, content: ContentPostDto): Promise<PostResult> {
    try {
      const account = await this.getAccountDetails(accountId);
      
      if (!account) {
        throw new Error(`Account with ID ${accountId} not found`);
      }

      const { accessToken, platformAccountId, accountType } = account;
      
      // Create the post payload
      let postPayload: any = {};
      
      // Set author based on account type (person or organization)
      if (accountType === 'person') {
        postPayload.author = `urn:li:person:${platformAccountId}`;
      } else if (accountType === 'organization') {
        postPayload.author = `urn:li:organization:${platformAccountId}`;
      } else {
        throw new Error(`Unsupported LinkedIn account type: ${accountType}`);
      }
      
      // Determine post content type (text, article, image, or video)
      if (content.mediaUrls && content.mediaUrls.length > 0) {
        if (this.isImageUrl(content.mediaUrls[0])) {
          // Image post
          const mediaId = await this.uploadImage(accessToken, postPayload.author, content.mediaUrls[0]);
          
          postPayload.content = {
            contentEntities: [
              {
                entityLocation: mediaId,
                thumbnails: [
                  {
                    resolvedUrl: content.mediaUrls[0],
                  },
                ],
              },
            ],
            title: content.title || '',
          };
          postPayload.text = {
            text: content.text || '',
          };
          postPayload.visibility = 'PUBLIC';
        } else if (this.isVideoUrl(content.mediaUrls[0])) {
          // Video post - more complex with initiation and status checks
          const mediaId = await this.uploadVideo(accessToken, postPayload.author, content.mediaUrls[0]);
          
          postPayload.content = {
            contentEntities: [
              {
                entity: mediaId,
              },
            ],
            title: content.title || '',
          };
          postPayload.text = {
            text: content.text || '',
          };
          postPayload.visibility = 'PUBLIC';
        }
      } else {
        // Text-only post
        postPayload = {
          author: postPayload.author,
          lifecycleState: 'PUBLISHED',
          specificContent: {
            'com.linkedin.ugc.ShareContent': {
              shareCommentary: {
                text: content.text || '',
              },
              shareMediaCategory: 'NONE',
            },
          },
          visibility: {
            'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
          },
        };
      }
      
      // Create the post
      const response = await axios.post(
        `${this.apiUrl}/ugcPosts`,
        postPayload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        },
      );
      
      const postId = response.data.id;
      const urnParts = postId.split(':');
      const postActivityId = urnParts[urnParts.length - 1];
      
      return {
        platformPostId: postId,
        status: 'success',
        postUrl: `https://www.linkedin.com/feed/update/${postActivityId}/`,
      };
    } catch (error) {
      this.logger.error(`Error posting to LinkedIn: ${error.message}`, error.stack);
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

      const { accessToken } = account;
      
      // Define metrics to fetch
      const defaultMetrics = [
        'impressions',
        'clicks',
        'likes',
        'comments',
        'shares',
        'engagement',
      ];
      
      const metricsToFetch = metrics.length > 0 ? metrics : defaultMetrics;
      
      const response = await axios.get(`${this.apiUrl}/socialActions/${postId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'X-Restli-Protocol-Version': '2.0.0',
        },
      });
      
      const now = new Date();
      const analyticsData: AnalyticsData[] = [];
      
      // Extract metrics from response
      if (response.data) {
        const data = response.data;
        
        if (metricsToFetch.includes('likes') && data.likesSummary) {
          analyticsData.push({
            metricName: 'likes',
            value: data.likesSummary.totalLikes || 0,
            timestamp: now,
            postId,
            platformSpecificId: postId,
          });
        }
        
        if (metricsToFetch.includes('comments') && data.commentsSummary) {
          analyticsData.push({
            metricName: 'comments',
            value: data.commentsSummary.totalComments || 0,
            timestamp: now,
            postId,
            platformSpecificId: postId,
          });
        }
        
        if (metricsToFetch.includes('shares') && data.sharesSummary) {
          analyticsData.push({
            metricName: 'shares',
            value: data.sharesSummary.totalShares || 0,
            timestamp: now,
            postId,
            platformSpecificId: postId,
          });
        }
      }
      
      // For organization posts, we can get additional metrics
      if (account.accountType === 'organization') {
        try {
          const shareStatistics = await axios.get(
            `${this.apiUrl}/organizationalEntityShareStatistics?q=organizationalEntity&organizationalEntity=${postId}`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            },
          );
          
          if (shareStatistics.data.elements && shareStatistics.data.elements.length > 0) {
            const stats = shareStatistics.data.elements[0];
            
            if (metricsToFetch.includes('impressions') && stats.totalShareStatistics && stats.totalShareStatistics.impressionCount) {
              analyticsData.push({
                metricName: 'impressions',
                value: stats.totalShareStatistics.impressionCount,
                timestamp: now,
                postId,
                platformSpecificId: postId,
              });
            }
            
            if (metricsToFetch.includes('clicks') && stats.totalShareStatistics && stats.totalShareStatistics.clickCount) {
              analyticsData.push({
                metricName: 'clicks',
                value: stats.totalShareStatistics.clickCount,
                timestamp: now,
                postId,
                platformSpecificId: postId,
              });
            }
            
            if (metricsToFetch.includes('engagement') && stats.totalShareStatistics && stats.totalShareStatistics.engagement) {
              analyticsData.push({
                metricName: 'engagement',
                value: stats.totalShareStatistics.engagement,
                timestamp: now,
                postId,
                platformSpecificId: postId,
              });
            }
          }
        } catch (error) {
          this.logger.warn(`Error fetching LinkedIn share statistics: ${error.message}`);
        }
      }
      
      return analyticsData;
    } catch (error) {
      this.logger.error(`Error getting LinkedIn post analytics: ${error.message}`, error.stack);
      return [];
    }
  }

  async getAccountAnalytics(accountId: string, startDate: Date, endDate: Date): Promise<AnalyticsData[]> {
    try {
      const account = await this.getAccountDetails(accountId);
      
      if (!account) {
        throw new Error(`Account with ID ${accountId} not found`);
      }

      const { accessToken, platformAccountId, accountType } = account;
      
      // For organization accounts, we can get more detailed analytics
      if (accountType === 'organization') {
        const organizationUrn = `urn:li:organization:${platformAccountId}`;
        
        // Format dates for LinkedIn API (milliseconds)
        const startTimestamp = startDate.getTime();
        const endTimestamp = endDate.getTime();
        
        // Get follower stats
        const followerResponse = await axios.get(
          `${this.apiUrl}/organizationalEntityFollowerStatistics?q=organizationalEntity&organizationalEntity=${organizationUrn}&timeIntervals.timeGranularityType=DAY&timeIntervals.timeRange.start=${startTimestamp}&timeIntervals.timeRange.end=${endTimestamp}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );
        
        // Get page stats
        const pageResponse = await axios.get(
          `${this.apiUrl}/organizationPageStatistics?q=organizationalEntity&organizationalEntity=${organizationUrn}&timeIntervals.timeGranularityType=DAY&timeIntervals.timeRange.start=${startTimestamp}&timeIntervals.timeRange.end=${endTimestamp}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );
        
        const analyticsData: AnalyticsData[] = [];
        
        // Parse follower stats
        if (
          followerResponse.data.elements &&
          followerResponse.data.elements.length > 0 &&
          followerResponse.data.elements[0].followerCountsByTimeRange &&
          followerResponse.data.elements[0].followerCountsByTimeRange.length > 0
        ) {
          const followerStats = followerResponse.data.elements[0].followerCountsByTimeRange;
          
          for (const stat of followerStats) {
            const timestamp = new Date(stat.timeRange.start);
            
            analyticsData.push({
              metricName: 'follower_count',
              value: stat.followerCounts.organizationalFollowerCounts.totalFollowerCount,
              timestamp,
              platformSpecificId: platformAccountId,
            });
          }
        }
        
        // Parse page stats
        if (
          pageResponse.data.elements &&
          pageResponse.data.elements.length > 0 &&
          pageResponse.data.elements[0].pageStatisticsByTimeRange &&
          pageResponse.data.elements[0].pageStatisticsByTimeRange.length > 0
        ) {
          const pageStats = pageResponse.data.elements[0].pageStatisticsByTimeRange;
          
          for (const stat of pageStats) {
            const timestamp = new Date(stat.timeRange.start);
            
            analyticsData.push({
              metricName: 'page_views',
              value: stat.pageStatistics.views.allPageViews.pageViews,
              timestamp,
              platformSpecificId: platformAccountId,
            });
            
            analyticsData.push({
              metricName: 'unique_visitors',
              value: stat.pageStatistics.views.allPageViews.uniqueVisitors,
              timestamp,
              platformSpecificId: platformAccountId,
            });
          }
        }
        
        return analyticsData;
      }
      
      // For personal accounts, metrics are limited
      return [];
    } catch (error) {
      this.logger.error(`Error getting LinkedIn account analytics: ${error.message}`, error.stack);
      return [];
    }
  }

  // Private helper methods
  private async getAccountDetails(accountId: string): Promise<{
    accessToken: string;
    platformAccountId: string;
    accountType: 'person' | 'organization';
  }> {
    // This would normally come from the database
    // Mocked for now - in reality, would query the social_accounts table
    return {
      accessToken: 'mock_token',
      platformAccountId: 'mock_platform_id',
      accountType: 'organization', // or 'person'
    };
  }

  private async getPostAccount(postId: string): Promise<{
    accessToken: string;
    platformAccountId: string;
    accountType: 'person' | 'organization';
  } | null> {
    // This would normally come from the database
    // Mocked for now - in reality, would query the posts and social_accounts tables
    return {
      accessToken: 'mock_token',
      platformAccountId: 'mock_platform_id',
      accountType: 'organization', // or 'person'
    };
  }

  private async uploadImage(accessToken: string, author: string, imageUrl: string): Promise<string> {
    try {
      // Step 1: Register the image upload
      const registerResponse = await axios.post(
        `${this.apiUrl}/assets?action=registerUpload`,
        {
          registerUploadRequest: {
            recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
            owner: author,
            serviceRelationships: [
              {
                relationshipType: 'OWNER',
                identifier: 'urn:li:service:linkedin.com',
              },
            ],
          },
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const uploadUrl = registerResponse.data.value.uploadMechanism['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'].uploadUrl;
      const assetId = registerResponse.data.value.asset;

      // Step 2: Download the image from the URL
      const imageResponse = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
      });

      // Step 3: Upload the image to LinkedIn
      await axios.put(
        uploadUrl,
        imageResponse.data,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/octet-stream',
          },
        },
      );

      return assetId;
    } catch (error) {
      this.logger.error(`Error uploading image to LinkedIn: ${error.message}`, error.stack);
      throw error;
    }
  }

  private async uploadVideo(accessToken: string, author: string, videoUrl: string): Promise<string> {
    try {
      // Step 1: Register the video upload
      const registerResponse = await axios.post(
        `${this.apiUrl}/assets?action=registerUpload`,
        {
          registerUploadRequest: {
            recipes: ['urn:li:digitalmediaRecipe:feedshare-video'],
            owner: author,
            serviceRelationships: [
              {
                relationshipType: 'OWNER',
                identifier: 'urn:li:service:linkedin.com',
              },
            ],
          },
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const uploadUrl = registerResponse.data.value.uploadMechanism['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'].uploadUrl;
      const assetId = registerResponse.data.value.asset;

      // Step 2: Download the video from the URL
      const videoResponse = await axios.get(videoUrl, {
        responseType: 'arraybuffer',
      });

      // Step 3: Upload the video to LinkedIn
      await axios.put(
        uploadUrl,
        videoResponse.data,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/octet-stream',
          },
        },
      );

      return assetId;
    } catch (error) {
      this.logger.error(`Error uploading video to LinkedIn: ${error.message}`, error.stack);
      throw error;
    }
  }

  private isImageUrl(url: string): boolean {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
    return imageExtensions.some(ext => url.toLowerCase().endsWith(ext));
  }

  private isVideoUrl(url: string): boolean {
    const videoExtensions = ['.mp4', '.mov', '.avi', '.wmv', '.flv', '.webm'];
    return videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
  }
}