import { ConfigService } from '@nestjs/config';
import { PlatformConnector, SocialAccountCredentials, ContentPostDto, PostResult, AnalyticsData } from '../platform.interfaces';
export declare class LinkedInConnector implements PlatformConnector {
    private readonly configService;
    private readonly logger;
    private readonly apiUrl;
    private readonly marketingApiUrl;
    constructor(configService: ConfigService);
    private get clientId();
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
    private uploadImage;
    private uploadVideo;
    private isImageUrl;
    private isVideoUrl;
}
