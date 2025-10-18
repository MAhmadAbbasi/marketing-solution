import { PrismaService } from '../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
export declare class AnalyticsService {
    private readonly prisma;
    private readonly configService;
    private readonly logger;
    constructor(prisma: PrismaService, configService: ConfigService);
    getPostAnalytics(postId: string, startDate?: Date, endDate?: Date): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        impressions: number;
        reach: number;
        engagement: number;
        clicks: number;
        likes: number;
        comments: number;
        shares: number;
        socialAccountId: string;
        postId: string;
        ctr: number;
        dataDate: Date;
    }[]>;
    getCampaignAnalytics(campaignId: string, startDate?: Date, endDate?: Date): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        impressions: number;
        reach: number;
        engagement: number;
        clicks: number;
        likes: number;
        comments: number;
        shares: number;
        socialAccountId: string;
        postId: string;
        ctr: number;
        dataDate: Date;
    }[]>;
    getUserAnalyticsSummary(userId: string, startDate?: Date, endDate?: Date): Promise<{
        engagement: number;
        ctr: number;
        postCount: number;
        impressions: number;
        likes: number;
        comments: number;
        shares: number;
        clicks: number;
        reach: number;
    }>;
    getDashboardAnalytics(userId: string, startDate?: Date, endDate?: Date): Promise<{
        summary: {
            engagement: number;
            ctr: number;
            postCount: number;
            impressions: number;
            likes: number;
            comments: number;
            shares: number;
            clicks: number;
            reach: number;
        };
        postCounts: {};
        socialAccounts: {
            id: string;
            platform: import("@prisma/client").$Enums.Platform;
            accountName: string;
        }[];
        period: {
            start: Date;
            end: Date;
        };
    }>;
    collectAnalyticsData(): Promise<void>;
}
