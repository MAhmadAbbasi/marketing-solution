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
var SchedulerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchedulerService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const schedule_1 = require("@nestjs/schedule");
const encryption_service_1 = require("../../common/encryption.service");
const platforms_service_1 = require("../platforms/platforms.service");
const enums_1 = require("../../interfaces/enums");
let SchedulerService = SchedulerService_1 = class SchedulerService {
    prisma;
    platformsService;
    encryptionService;
    logger = new common_1.Logger(SchedulerService_1.name);
    constructor(prisma, platformsService, encryptionService) {
        this.prisma = prisma;
        this.platformsService = platformsService;
        this.encryptionService = encryptionService;
    }
    async createSchedule(data, userId) {
        try {
            return this.prisma.post.create({
                data: {
                    socialAccountId: data.socialAccountId,
                    platform: data.platform,
                    contentId: data.contentId,
                    scheduledPostId: data.scheduledPostId,
                    status: 'PENDING',
                },
            });
        }
        catch (error) {
            this.logger.error(`Failed to create schedule: ${error.message}`, error.stack);
            throw error;
        }
    }
    async getScheduleById(id) {
        const schedule = await this.prisma.post.findUnique({
            where: { id },
            include: {
                socialAccount: true,
            },
        });
        if (!schedule) {
            throw new common_1.NotFoundException(`Schedule with ID ${id} not found`);
        }
        return schedule;
    }
    async getAllSchedules(userId, skip = 0, take = 10) {
        return this.prisma.post.findMany({
            where: {
                socialAccount: {
                    userId: userId,
                },
                status: {
                    in: [enums_1.PostStatus.PENDING],
                },
            },
            include: {
                socialAccount: true,
                content: true,
            },
            skip,
            take,
            orderBy: {
                createdAt: 'asc',
            },
        });
    }
    async deleteSchedule(id) {
        await this.getScheduleById(id);
        return this.prisma.post.delete({
            where: { id },
        });
    }
    async executeScheduledPosts() {
        this.logger.log('Executing scheduled posts...');
        try {
            const scheduledPosts = await this.prisma.post.findMany({
                where: {
                    status: enums_1.PostStatus.PENDING,
                },
                include: {
                    socialAccount: true,
                    content: true,
                },
            });
            this.logger.log(`Found ${scheduledPosts.length} posts to process`);
            for (const post of scheduledPosts) {
                try {
                    const result = await this.postToPlatform(post);
                    if (result.status === 'success') {
                        await this.prisma.post.update({
                            where: { id: post.id },
                            data: {
                                status: enums_1.PostStatus.PUBLISHED,
                                platformPostId: result.platformPostId,
                                postUrl: result.status === 'success' && 'postUrl' in result ? result.postUrl : null,
                                postedAt: new Date(),
                            },
                        });
                        this.logger.log(`Post ${post.id} published successfully`);
                    }
                    else {
                        await this.prisma.post.update({
                            where: { id: post.id },
                            data: {
                                status: enums_1.PostStatus.FAILED,
                            },
                        });
                        this.logger.error(`Post ${post.id} failed: ${result.error}`);
                    }
                }
                catch (error) {
                    this.logger.error(`Failed to process post ${post.id}: ${error.message}`, error.stack);
                    await this.prisma.post.update({
                        where: { id: post.id },
                        data: {
                            status: enums_1.PostStatus.FAILED,
                        },
                    });
                }
            }
        }
        catch (error) {
            this.logger.error(`Failed to execute scheduled posts: ${error.message}`, error.stack);
        }
    }
    async postToPlatform(post) {
        try {
            const accessToken = this.encryptionService.decrypt(post.socialAccount.accessToken);
            let refreshToken = undefined;
            if (post.socialAccount.refreshToken) {
                refreshToken = this.encryptionService.decrypt(post.socialAccount.refreshToken);
            }
            const content = {
                mediaUrls: post.mediaUrls,
                text: post.text,
                title: post.text?.split('\n')[0] || '',
                scheduledTime: post.scheduledTime,
                adaptationId: post.adaptationId,
                campaignId: post.campaignId,
                metadata: post.metadata,
            };
            return this.platformsService.postContent(post.platform, post.socialAccount.accountId, content);
        }
        catch (error) {
            this.logger.error(`Failed to post to ${post.platform} for post ${post.id}: ${error.message}`, error.stack);
            return {
                platformPostId: '',
                status: 'failed',
                error: error.message,
            };
        }
    }
};
exports.SchedulerService = SchedulerService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_MINUTE),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SchedulerService.prototype, "executeScheduledPosts", null);
exports.SchedulerService = SchedulerService = SchedulerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        platforms_service_1.PlatformsService,
        encryption_service_1.EncryptionService])
], SchedulerService);
//# sourceMappingURL=scheduler.service.js.map