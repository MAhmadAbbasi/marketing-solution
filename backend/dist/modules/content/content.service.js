"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ContentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const storage_service_1 = require("../../common/storage.service");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
let ContentService = ContentService_1 = class ContentService {
    prisma;
    storageService;
    logger = new common_1.Logger(ContentService_1.name);
    tempDir = path.join(os.tmpdir(), 'asentyx-media');
    constructor(prisma, storageService) {
        this.prisma = prisma;
        this.storageService = storageService;
        if (!fs.existsSync(this.tempDir)) {
            fs.mkdirSync(this.tempDir, { recursive: true });
        }
    }
    async createContent(data, userId) {
        try {
            const content = await this.prisma.content.create({
                data: {
                    title: data.title,
                    description: data.description,
                    mediaUrls: data.mediaUrls,
                    mediaType: data.mediaType,
                    metadata: data.metadata,
                    ...(data.campaignId ? {
                        campaigns: {
                            connect: [{ id: data.campaignId }]
                        }
                    } : {}),
                },
            });
            return content;
        }
        catch (error) {
            this.logger.error(`Failed to create content: ${error.message}`, error.stack);
            throw error;
        }
    }
    async getAllContent(userId, skip = 0, take = 10) {
        return this.prisma.content.findMany({
            skip,
            take,
            orderBy: { createdAt: 'desc' },
        });
    }
    async getContentById(id) {
        const content = await this.prisma.content.findUnique({
            where: { id },
            include: {
                adaptations: true,
            },
        });
        if (!content) {
            throw new common_1.NotFoundException(`Content with ID ${id} not found`);
        }
        return content;
    }
    async updateContent(id, data) {
        await this.getContentById(id);
        return this.prisma.content.update({
            where: { id },
            data,
        });
    }
    async deleteContent(id) {
        await this.getContentById(id);
        return this.prisma.content.delete({
            where: { id },
        });
    }
    async getContentAdaptations(contentId) {
        await this.getContentById(contentId);
        return this.prisma.contentAdaptation.findMany({
            where: { contentId },
        });
    }
    async getContentAdaptation(contentId, platform) {
        await this.getContentById(contentId);
        const adaptation = await this.prisma.contentAdaptation.findFirst({
            where: {
                contentId,
                platform,
            },
        });
        if (!adaptation) {
            return null;
        }
        return adaptation;
    }
};
exports.ContentService = ContentService;
exports.ContentService = ContentService = ContentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        storage_service_1.StorageService])
], ContentService);
//# sourceMappingURL=content.service.js.map