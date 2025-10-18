"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AnalyticsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("../../prisma/prisma.service");
const config_1 = require("@nestjs/config");
let AnalyticsService = AnalyticsService_1 = class AnalyticsService {
    prisma;
    configService;
    logger = new common_1.Logger(AnalyticsService_1.name);
    constructor(prisma, configService) {
        this.prisma = prisma;
        this.configService = configService;
    }
    async getPostAnalytics(postId, startDate, endDate) {
        try {
            const analytics = await this.prisma.analyticsData.findMany({
                where: {
                    postId,
                    dataDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                orderBy: {
                    dataDate: 'asc',
                },
            });
            return analytics;
        }
        catch (error) {
            this.logger.error(`Failed to get post analytics: ${error.message}`, error.stack);
            throw new Error(`Failed to get post analytics: ${error.message}`);
        }
    }
    async getCampaignAnalytics(campaignId, startDate, endDate) {
        try {
            const posts = await this.prisma.post.findMany({
                where: {
                    campaignId,
                },
                select: {
                    id: true,
                },
            });
            const postIds = posts.map(post => post.id);
            const analytics = await this.prisma.analyticsData.findMany({
                where: {
                    postId: {
                        in: postIds,
                    },
                    dataDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                orderBy: {
                    dataDate: 'asc',
                },
            });
            return analytics;
        }
        catch (error) {
            this.logger.error(`Failed to get campaign analytics: ${error.message}`, error.stack);
            throw new Error(`Failed to get campaign analytics: ${error.message}`);
        }
    }
    async getUserAnalyticsSummary(userId, startDate, endDate) {
        try {
            const socialAccounts = await this.prisma.socialAccount.findMany({
                where: {
                    userId,
                },
                select: {
                    id: true,
                },
            });
            const accountIds = socialAccounts.map(account => account.id);
            const analytics = await this.prisma.analyticsData.groupBy({
                by: ['postId'],
                where: {
                    socialAccountId: {
                        in: accountIds,
                    },
                    dataDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                _sum: {
                    impressions: true,
                    likes: true,
                    comments: true,
                    shares: true,
                    clicks: true,
                    reach: true,
                },
            });
            const totals = analytics.reduce((acc, curr) => {
                acc.impressions += curr._sum.impressions || 0;
                acc.likes += curr._sum.likes || 0;
                acc.comments += curr._sum.comments || 0;
                acc.shares += curr._sum.shares || 0;
                acc.clicks += curr._sum.clicks || 0;
                acc.reach += curr._sum.reach || 0;
                return acc;
            }, {
                impressions: 0,
                likes: 0,
                comments: 0,
                shares: 0,
                clicks: 0,
                reach: 0,
            });
            const interactions = totals.likes + totals.comments + totals.shares;
            const engagement = totals.impressions > 0 ? (interactions / totals.impressions) * 100 : 0;
            const ctr = totals.impressions > 0 && totals.clicks > 0 ? (totals.clicks / totals.impressions) * 100 : 0;
            return {
                ...totals,
                engagement,
                ctr,
                postCount: analytics.length,
            };
        }
        catch (error) {
            this.logger.error(`Failed to get user analytics summary: ${error.message}`, error.stack);
            throw new Error(`Failed to get user analytics summary: ${error.message}`);
        }
    }
    async getDashboardAnalytics(userId, startDate, endDate) {
        const end = endDate || new Date();
        const start = startDate || new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
        try {
            const summary = await this.getUserAnalyticsSummary(userId, start, end);
            const socialAccounts = await this.prisma.socialAccount.findMany({
                where: {
                    userId,
                },
                select: {
                    id: true,
                    platform: true,
                    accountName: true,
                },
            });
            const posts = await this.prisma.post.groupBy({
                by: ['platform'],
                where: {
                    socialAccount: {
                        userId,
                    },
                },
                _count: {
                    id: true,
                },
            });
            const postCounts = posts.reduce((acc, curr) => {
                acc[curr.platform] = curr._count.id;
                return acc;
            }, {});
            return {
                summary,
                postCounts,
                socialAccounts,
                period: {
                    start,
                    end,
                },
            };
        }
        catch (error) {
            this.logger.error(`Failed to get dashboard analytics: ${error.message}`, error.stack);
            throw new Error(`Failed to get dashboard analytics: ${error.message}`);
        }
    }
    async collectAnalyticsData() {
        this.logger.log('Analytics data collection scheduled task running...');
        this.logger.log('Analytics collection completed');
    }
};
exports.AnalyticsService = AnalyticsService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AnalyticsService.prototype, "collectAnalyticsData", null);
exports.AnalyticsService = AnalyticsService = AnalyticsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map