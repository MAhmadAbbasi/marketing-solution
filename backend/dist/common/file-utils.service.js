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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var FileUtilsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileUtilsService = void 0;
const common_1 = require("@nestjs/common");
const sharp_1 = __importDefault(require("sharp"));
const fluent_ffmpeg_1 = __importDefault(require("fluent-ffmpeg"));
const path_1 = require("path");
const fs_1 = require("fs");
const storage_service_1 = require("./storage.service");
let FileUtilsService = FileUtilsService_1 = class FileUtilsService {
    storageService;
    logger = new common_1.Logger(FileUtilsService_1.name);
    constructor(storageService) {
        this.storageService = storageService;
    }
    async resizeImage(imageUrl, options) {
        try {
            const tempDir = (0, path_1.join)(process.cwd(), 'temp');
            await fs_1.promises.mkdir(tempDir, { recursive: true });
            const tempInputPath = (0, path_1.join)(tempDir, `input-${Date.now()}`);
            const tempOutputPath = (0, path_1.join)(tempDir, `output-${Date.now()}.${options.format || 'jpeg'}`);
            await this.storageService.downloadFile(imageUrl, tempInputPath);
            const transformer = (0, sharp_1.default)(tempInputPath);
            if (options.width || options.height) {
                transformer.resize({
                    width: options.width,
                    height: options.height,
                    fit: options.fit || 'cover',
                });
            }
            switch (options.format) {
                case 'jpeg':
                    transformer.jpeg({ quality: options.quality || 80 });
                    break;
                case 'png':
                    transformer.png({ quality: options.quality || 80 });
                    break;
                case 'webp':
                    transformer.webp({ quality: options.quality || 80 });
                    break;
                case 'avif':
                    transformer.avif({ quality: options.quality || 80 });
                    break;
                default:
                    transformer.jpeg({ quality: options.quality || 80 });
            }
            await transformer.toFile(tempOutputPath);
            const resizedImageBuffer = await fs_1.promises.readFile(tempOutputPath);
            const filename = `resized-${Date.now()}.${options.format || 'jpeg'}`;
            const contentType = `image/${options.format || 'jpeg'}`;
            const uploadedUrl = await this.storageService.uploadFile(resizedImageBuffer, filename, contentType);
            await fs_1.promises.unlink(tempInputPath).catch(() => { });
            await fs_1.promises.unlink(tempOutputPath).catch(() => { });
            return uploadedUrl;
        }
        catch (error) {
            this.logger.error(`Error resizing image: ${error.message}`, error.stack);
            throw error;
        }
    }
    async generateVideoThumbnail(videoUrl, options) {
        return new Promise(async (resolve, reject) => {
            try {
                const tempDir = (0, path_1.join)(process.cwd(), 'temp');
                await fs_1.promises.mkdir(tempDir, { recursive: true });
                const tempVideoPath = (0, path_1.join)(tempDir, `video-${Date.now()}`);
                const tempThumbnailPath = (0, path_1.join)(tempDir, `thumbnail-${Date.now()}.${options.format || 'jpeg'}`);
                await this.storageService.downloadFile(videoUrl, tempVideoPath);
                (0, fluent_ffmpeg_1.default)(tempVideoPath)
                    .on('error', (err) => {
                    this.logger.error(`FFmpeg error: ${err.message}`, err.stack);
                    reject(err);
                })
                    .on('end', async () => {
                    try {
                        const thumbnailBuffer = await fs_1.promises.readFile(tempThumbnailPath);
                        const filename = `thumbnail-${Date.now()}.${options.format || 'jpeg'}`;
                        const contentType = `image/${options.format || 'jpeg'}`;
                        const uploadedUrl = await this.storageService.uploadFile(thumbnailBuffer, filename, contentType);
                        await fs_1.promises.unlink(tempVideoPath).catch(() => { });
                        await fs_1.promises.unlink(tempThumbnailPath).catch(() => { });
                        resolve(uploadedUrl);
                    }
                    catch (error) {
                        reject(error);
                    }
                })
                    .screenshots({
                    timestamps: [options.time || '00:00:01'],
                    filename: (0, path_1.basename)(tempThumbnailPath),
                    folder: (0, path_1.dirname)(tempThumbnailPath),
                    size: `${options.width || '640'}x${options.height || '360'}`,
                });
            }
            catch (error) {
                this.logger.error(`Error generating video thumbnail: ${error.message}`, error.stack);
                reject(error);
            }
        });
    }
    async createImageVariations(imageUrl, variations) {
        try {
            const results = {};
            for (const variation of variations) {
                const url = await this.resizeImage(imageUrl, variation.options);
                results[variation.name] = url;
            }
            return results;
        }
        catch (error) {
            this.logger.error(`Error creating image variations: ${error.message}`, error.stack);
            throw error;
        }
    }
};
exports.FileUtilsService = FileUtilsService;
exports.FileUtilsService = FileUtilsService = FileUtilsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [storage_service_1.StorageService])
], FileUtilsService);
//# sourceMappingURL=file-utils.service.js.map