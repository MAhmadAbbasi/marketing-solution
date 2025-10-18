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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadsController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const storage_service_1 = require("../common/storage.service");
const file_utils_service_1 = require("../common/file-utils.service");
const uploads_service_1 = require("./uploads.service");
let UploadsController = class UploadsController {
    storageService;
    fileUtilsService;
    uploadsService;
    constructor(storageService, fileUtilsService, uploadsService) {
        this.storageService = storageService;
        this.fileUtilsService = fileUtilsService;
        this.uploadsService = uploadsService;
    }
    async uploadFile(file) {
        const url = await this.storageService.uploadFile(file.buffer, file.originalname, file.mimetype);
        return {
            url,
            originalName: file.originalname,
            size: file.size,
            mimeType: file.mimetype,
        };
    }
    async uploadFileFromUrl(body) {
        const url = await this.storageService.uploadFileFromUrl(body.url, body.fileName);
        return {
            url,
            originalUrl: body.url,
        };
    }
    async getFile(fileUrl, res) {
        const stream = await this.storageService.getFileReadStream(fileUrl);
        const fileExt = fileUrl.split('.').pop()?.toLowerCase();
        switch (fileExt) {
            case 'jpg':
            case 'jpeg':
                res.set('Content-Type', 'image/jpeg');
                break;
            case 'png':
                res.set('Content-Type', 'image/png');
                break;
            case 'gif':
                res.set('Content-Type', 'image/gif');
                break;
            case 'mp4':
                res.set('Content-Type', 'video/mp4');
                break;
            default:
                res.set('Content-Type', 'application/octet-stream');
        }
        return new common_1.StreamableFile(stream);
    }
    async resizeImage(body) {
        const resizedImageUrl = await this.fileUtilsService.resizeImage(body.url, body.options);
        return {
            originalUrl: body.url,
            resizedUrl: resizedImageUrl,
            options: body.options,
        };
    }
    async generateThumbnail(body) {
        const thumbnailUrl = await this.fileUtilsService.generateVideoThumbnail(body.url, body.options);
        return {
            originalUrl: body.url,
            thumbnailUrl: thumbnailUrl,
            options: body.options,
        };
    }
    async createVariations(body) {
        const variations = await this.fileUtilsService.createImageVariations(body.url, body.variations);
        return {
            originalUrl: body.url,
            variations,
        };
    }
    async fileExists(fileUrl) {
        const exists = await this.uploadsService.fileExists(fileUrl);
        return { exists, url: fileUrl };
    }
    async deleteFile(fileUrl) {
        await this.storageService.deleteFile(fileUrl);
        return { success: true };
    }
};
exports.UploadsController = UploadsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UploadsController.prototype, "uploadFile", null);
__decorate([
    (0, common_1.Post)('from-url'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UploadsController.prototype, "uploadFileFromUrl", null);
__decorate([
    (0, common_1.Get)(':fileUrl'),
    __param(0, (0, common_1.Param)('fileUrl')),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], UploadsController.prototype, "getFile", null);
__decorate([
    (0, common_1.Post)('resize'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UploadsController.prototype, "resizeImage", null);
__decorate([
    (0, common_1.Post)('thumbnail'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UploadsController.prototype, "generateThumbnail", null);
__decorate([
    (0, common_1.Post)('variations'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UploadsController.prototype, "createVariations", null);
__decorate([
    (0, common_1.Get)('exists'),
    __param(0, (0, common_1.Query)('url')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UploadsController.prototype, "fileExists", null);
__decorate([
    (0, common_1.Delete)(':fileUrl'),
    __param(0, (0, common_1.Param)('fileUrl')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UploadsController.prototype, "deleteFile", null);
exports.UploadsController = UploadsController = __decorate([
    (0, common_1.Controller)('uploads'),
    __metadata("design:paramtypes", [storage_service_1.StorageService,
        file_utils_service_1.FileUtilsService,
        uploads_service_1.UploadsService])
], UploadsController);
//# sourceMappingURL=uploads.controller.js.map