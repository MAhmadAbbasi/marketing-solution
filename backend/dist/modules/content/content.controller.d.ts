import { ContentService } from './content.service';
import { CreateContentDto } from '../../dtos/content/create-content.dto';
import { UpdateContentDto } from '../../dtos/content/update-content.dto';
import { Platform } from '../../interfaces/enums';
export declare class ContentController {
    private readonly contentService;
    constructor(contentService: ContentService);
    createContent(createContentDto: CreateContentDto, req: any): Promise<{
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
    getAllContent(req: any, skip?: number, take?: number): Promise<{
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
    updateContent(id: string, updateContentDto: UpdateContentDto): Promise<{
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
    getContentAdaptations(id: string): Promise<{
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
    getContentAdaptation(id: string, platform: Platform): Promise<{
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
