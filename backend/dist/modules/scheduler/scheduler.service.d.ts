import { PrismaService } from '../../prisma/prisma.service';
import { EncryptionService } from '../../common/encryption.service';
import { PlatformsService } from '../platforms/platforms.service';
export declare class SchedulerService {
    private readonly prisma;
    private readonly platformsService;
    private readonly encryptionService;
    private readonly logger;
    constructor(prisma: PrismaService, platformsService: PlatformsService, encryptionService: EncryptionService);
    createSchedule(data: any, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.PostStatus;
        contentId: string;
        platform: import("@prisma/client").$Enums.Platform;
        platformPostId: string | null;
        postUrl: string | null;
        postedAt: Date | null;
        socialAccountId: string;
        campaignId: string | null;
        scheduledPostId: string | null;
    }>;
    getScheduleById(id: string): Promise<{
        socialAccount: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            platform: import("@prisma/client").$Enums.Platform;
            accessToken: string;
            refreshToken: string | null;
            accountId: string;
            accountName: string;
            tokenExpiry: Date | null;
            isActive: boolean;
            lastSyncedAt: Date | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.PostStatus;
        contentId: string;
        platform: import("@prisma/client").$Enums.Platform;
        platformPostId: string | null;
        postUrl: string | null;
        postedAt: Date | null;
        socialAccountId: string;
        campaignId: string | null;
        scheduledPostId: string | null;
    }>;
    getAllSchedules(userId: string, skip?: number, take?: number): Promise<({
        socialAccount: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            platform: import("@prisma/client").$Enums.Platform;
            accessToken: string;
            refreshToken: string | null;
            accountId: string;
            accountName: string;
            tokenExpiry: Date | null;
            isActive: boolean;
            lastSyncedAt: Date | null;
        };
        content: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            title: string;
            description: string | null;
            mediaUrls: string[];
            mediaType: import("@prisma/client").$Enums.MediaType;
            hashtags: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.PostStatus;
        contentId: string;
        platform: import("@prisma/client").$Enums.Platform;
        platformPostId: string | null;
        postUrl: string | null;
        postedAt: Date | null;
        socialAccountId: string;
        campaignId: string | null;
        scheduledPostId: string | null;
    })[]>;
    deleteSchedule(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.PostStatus;
        contentId: string;
        platform: import("@prisma/client").$Enums.Platform;
        platformPostId: string | null;
        postUrl: string | null;
        postedAt: Date | null;
        socialAccountId: string;
        campaignId: string | null;
        scheduledPostId: string | null;
    }>;
    executeScheduledPosts(): Promise<void>;
    private postToPlatform;
}
