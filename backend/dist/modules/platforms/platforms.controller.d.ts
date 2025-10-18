import { PlatformsService } from './platforms.service';
import { PrismaService } from '../../prisma/prisma.service';
import { EncryptionService } from '../../common/encryption.service';
declare enum Platform {
    FACEBOOK = "FACEBOOK",
    INSTAGRAM = "INSTAGRAM",
    TIKTOK = "TIKTOK",
    LINKEDIN = "LINKEDIN",
    WHATSAPP = "WHATSAPP",
    YOUTUBE = "YOUTUBE"
}
export declare class PlatformsController {
    private readonly platformsService;
    private readonly prisma;
    private readonly encryptionService;
    constructor(platformsService: PlatformsService, prisma: PrismaService, encryptionService: EncryptionService);
    getSupportedPlatforms(): Promise<Platform[]>;
    getAuthUrl(platform: Platform, redirectUri: string): Promise<{
        authUrl: string;
    }>;
    handleAuthCallback(req: any, platform: Platform, code: string, redirectUri: string): Promise<{
        success: boolean;
        message: string;
        accountId: string;
    }>;
    getUserAccounts(req: any): Promise<{
        id: string;
        createdAt: Date;
        platform: import("@prisma/client").$Enums.Platform;
        accountName: string;
        isActive: boolean;
        lastSyncedAt: Date | null;
    }[]>;
    refreshAccountToken(req: any, accountId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    disconnectAccount(req: any, accountId: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
export {};
