import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../common/storage.service';
import { Platform } from '../../interfaces/enums';
export declare class ContentService {
    private readonly prisma;
    private readonly storageService;
    private readonly logger;
    private readonly tempDir;
    constructor(prisma: PrismaService, storageService: StorageService);
    createContent(data: any, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        title: string;
        description: string | null;
        mediaUrls: string[];
        mediaType: import("@prisma/client").$Enums.MediaType;
        hashtags: string | null;
    }>;
    getAllContent(userId: string, skip?: number, take?: number): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        title: string;
        description: string | null;
        mediaUrls: string[];
        mediaType: import("@prisma/client").$Enums.MediaType;
        hashtags: string | null;
    }[]>;
    getContentById(id: string): Promise<{
        adaptations: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            contentId: string;
            platform: import("@prisma/client").$Enums.Platform;
            mediaUrl: string;
            width: number | null;
            height: number | null;
            format: string | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        title: string;
        description: string | null;
        mediaUrls: string[];
        mediaType: import("@prisma/client").$Enums.MediaType;
        hashtags: string | null;
    }>;
    updateContent(id: string, data: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        title: string;
        description: string | null;
        mediaUrls: string[];
        mediaType: import("@prisma/client").$Enums.MediaType;
        hashtags: string | null;
    }>;
    deleteContent(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        title: string;
        description: string | null;
        mediaUrls: string[];
        mediaType: import("@prisma/client").$Enums.MediaType;
        hashtags: string | null;
    }>;
    getContentAdaptations(contentId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        contentId: string;
        platform: import("@prisma/client").$Enums.Platform;
        mediaUrl: string;
        width: number | null;
        height: number | null;
        format: string | null;
    }[]>;
    getContentAdaptation(contentId: string, platform: Platform): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        contentId: string;
        platform: import("@prisma/client").$Enums.Platform;
        mediaUrl: string;
        width: number | null;
        height: number | null;
        format: string | null;
    } | null>;
}
