import { StorageService } from './storage.service';
export type ImageResizeOptions = {
    width?: number;
    height?: number;
    fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
    quality?: number;
    format?: 'jpeg' | 'png' | 'webp' | 'avif';
};
export type VideoThumbnailOptions = {
    time?: string;
    width?: number;
    height?: number;
    quality?: number;
    format?: 'jpeg' | 'png' | 'webp';
};
export declare class FileUtilsService {
    private readonly storageService;
    private readonly logger;
    constructor(storageService: StorageService);
    resizeImage(imageUrl: string, options: ImageResizeOptions): Promise<string>;
    generateVideoThumbnail(videoUrl: string, options: VideoThumbnailOptions): Promise<string>;
    createImageVariations(imageUrl: string, variations: {
        name: string;
        options: ImageResizeOptions;
    }[]): Promise<Record<string, string>>;
}
