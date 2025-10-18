import { ConfigService } from '@nestjs/config';
import { PlatformConnector, SocialAccountCredentials, ContentPostDto, PostResult, AnalyticsData } from '../platform.interfaces';
export declare class TikTokConnector implements PlatformConnector {
    private readonly configService;
    private readonly logger;
    private readonly apiUrl;
    private readonly businessApiUrl;
    constructor(configService: ConfigService);
    private get clientKey();
    private get clientSecret();
    private get isDemoMode();
    getAuthUrl(redirectUri: string): string;
    handleAuthCallback(code: string, redirectUri: string): Promise<SocialAccountCredentials>;
    refreshAccessToken(refreshToken: string): Promise<Partial<SocialAccountCredentials>>;
    postContent(accountId: string, content: ContentPostDto): Promise<PostResult>;
    getPostAnalytics(postId: string, metrics: string[]): Promise<AnalyticsData[]>;
    getAccountAnalytics(accountId: string, startDate: Date, endDate: Date): Promise<AnalyticsData[]>;
    private getAccountDetails;
    private getPostAccount;
    private isVideoUrl;
}
