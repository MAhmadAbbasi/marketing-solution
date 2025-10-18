import { MetaConnector } from './meta/meta.connector';
import { TikTokConnector } from './tiktok/tiktok.connector';
import { LinkedInConnector } from './linkedin/linkedin.connector';
import { PlatformConnector, SocialAccountCredentials, ContentPostDto, PostResult, AnalyticsData } from './platform.interfaces';
import { Platform } from '../../interfaces/enums';
export declare class PlatformsService {
    private readonly metaConnector;
    private readonly tiktokConnector;
    private readonly linkedinConnector;
    private readonly logger;
    constructor(metaConnector: MetaConnector, tiktokConnector: TikTokConnector, linkedinConnector: LinkedInConnector);
    getPlatformConnector(platform: Platform): PlatformConnector;
    getAuthUrl(platform: Platform, redirectUri: string): string;
    handleAuthCallback(platform: Platform, code: string, redirectUri: string): Promise<SocialAccountCredentials>;
    refreshAccessToken(platform: Platform, refreshToken: string): Promise<Partial<SocialAccountCredentials>>;
    postContent(platform: Platform, accountId: string, content: ContentPostDto): Promise<PostResult>;
    getPostAnalytics(platform: Platform, postId: string, metrics: string[]): Promise<AnalyticsData[]>;
    getAccountAnalytics(platform: Platform, accountId: string, startDate: Date, endDate: Date): Promise<AnalyticsData[]>;
}
