import { StreamableFile } from '@nestjs/common';
import type { Response } from 'express';
import { StorageService } from '../common/storage.service';
import { FileUtilsService, ImageResizeOptions, VideoThumbnailOptions } from '../common/file-utils.service';
import { UploadsService } from './uploads.service';
export declare class UploadsController {
    private readonly storageService;
    private readonly fileUtilsService;
    private readonly uploadsService;
    constructor(storageService: StorageService, fileUtilsService: FileUtilsService, uploadsService: UploadsService);
    uploadFile(file: Express.Multer.File): Promise<{
        url: string;
        originalName: string;
        size: number;
        mimeType: string;
    }>;
    uploadFileFromUrl(body: {
        url: string;
        fileName?: string;
    }): Promise<{
        url: string;
        originalUrl: string;
    }>;
    getFile(fileUrl: string, res: Response): Promise<StreamableFile>;
    resizeImage(body: {
        url: string;
        options: ImageResizeOptions;
    }): Promise<{
        originalUrl: string;
        resizedUrl: string;
        options: ImageResizeOptions;
    }>;
    generateThumbnail(body: {
        url: string;
        options: VideoThumbnailOptions;
    }): Promise<{
        originalUrl: string;
        thumbnailUrl: string;
        options: VideoThumbnailOptions;
    }>;
    createVariations(body: {
        url: string;
        variations: {
            name: string;
            options: ImageResizeOptions;
        }[];
    }): Promise<{
        originalUrl: string;
        variations: Record<string, string>;
    }>;
    fileExists(fileUrl: string): Promise<{
        exists: boolean;
        url: string;
    }>;
    deleteFile(fileUrl: string): Promise<{
        success: boolean;
    }>;
}
