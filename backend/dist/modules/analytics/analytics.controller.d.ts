import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getDashboardAnalytics(req: any, startDate?: string, endDate?: string): Promise<{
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
    getPostAnalytics(postId: string, startDate?: string, endDate?: string): Promise<{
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
    getCampaignAnalytics(campaignId: string, startDate?: string, endDate?: string): Promise<{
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
    getAnalyticsSummary(req: any, startDate?: string, endDate?: string): Promise<{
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
}
