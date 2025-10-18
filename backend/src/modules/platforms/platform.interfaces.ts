export interface PlatformConnector {
  // Authentication methods
  getAuthUrl(redirectUri: string): string;
  handleAuthCallback(code: string, redirectUri: string): Promise<SocialAccountCredentials>;
  refreshAccessToken(refreshToken: string): Promise<Partial<SocialAccountCredentials>>;
  
  // Content posting methods
  postContent(accountId: string, content: ContentPostDto): Promise<PostResult>;
  
  // Analytics methods
  getPostAnalytics(postId: string, metrics: string[]): Promise<AnalyticsData[]>;
  getAccountAnalytics(accountId: string, startDate: Date, endDate: Date): Promise<AnalyticsData[]>;
}

export interface SocialAccountCredentials {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  tokenType?: string;
  platformUserId: string;
  platformUserName: string;
  profileImageUrl?: string;
  additionalData?: Record<string, any>;
}

export interface ContentPostDto {
  mediaUrls?: string[];
  text?: string;
  title?: string;
  scheduledTime?: Date;
  adaptationId?: string;
  campaignId?: string;
  metadata?: Record<string, any>;
}

export interface PostResult {
  platformPostId: string;
  postUrl?: string;
  status: 'success' | 'failed' | 'pending';
  error?: string;
  additionalData?: Record<string, any>;
}

export interface AnalyticsData {
  metricName: string;
  value: number;
  timestamp: Date;
  postId?: string;
  platformSpecificId?: string;
  additionalData?: Record<string, any>;
}