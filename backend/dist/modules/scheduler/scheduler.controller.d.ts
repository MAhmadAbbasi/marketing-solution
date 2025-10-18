import { SchedulerService } from './scheduler.service';
import { CreateScheduleDto } from '../../dtos/scheduler/create-schedule.dto';
export declare class SchedulerController {
    private readonly schedulerService;
    constructor(schedulerService: SchedulerService);
    createSchedule(createScheduleDto: CreateScheduleDto, req: any): Promise<{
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
    getAllSchedules(req: any, skip?: number, take?: number): Promise<({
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
}
