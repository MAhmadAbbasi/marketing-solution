import { Injectable, Logger } from '@nestjs/common';
import sharp from 'sharp';
import ffmpeg from 'fluent-ffmpeg';
import { join, basename, dirname } from 'path';
import { promises as fsPromises } from 'fs';
import { StorageService } from './storage.service';

export type ImageResizeOptions = {
  width?: number;
  height?: number;
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp' | 'avif';
};

export type VideoThumbnailOptions = {
  time?: string; // e.g., '00:00:05'
  width?: number;
  height?: number;
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
};

@Injectable()
export class FileUtilsService {
  private readonly logger = new Logger(FileUtilsService.name);

  constructor(private readonly storageService: StorageService) {}

  /**
   * Resize an image and upload it to storage
   * 
   * @param imageUrl The URL of the image to resize
   * @param options Resize options
   * @returns The URL of the resized image
   */
  async resizeImage(imageUrl: string, options: ImageResizeOptions): Promise<string> {
    try {
      // Create a temporary directory for processing
      const tempDir = join(process.cwd(), 'temp');
      await fsPromises.mkdir(tempDir, { recursive: true });
      
      // Generate temporary file names
      const tempInputPath = join(tempDir, `input-${Date.now()}`);
      const tempOutputPath = join(tempDir, `output-${Date.now()}.${options.format || 'jpeg'}`);
      
      // Download the original image
      await this.storageService.downloadFile(imageUrl, tempInputPath);
      
      // Process the image with Sharp
      const transformer = sharp(tempInputPath);
      
      // Apply resize options
      if (options.width || options.height) {
        transformer.resize({
          width: options.width,
          height: options.height,
          fit: options.fit || 'cover',
        });
      }
      
      // Apply format and quality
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
      
      // Save the processed image
      await transformer.toFile(tempOutputPath);
      
      // Upload the processed image to storage
      const resizedImageBuffer = await fsPromises.readFile(tempOutputPath);
      const filename = `resized-${Date.now()}.${options.format || 'jpeg'}`;
      const contentType = `image/${options.format || 'jpeg'}`;
      
      const uploadedUrl = await this.storageService.uploadFile(
        resizedImageBuffer,
        filename,
        contentType,
      );
      
      // Clean up temporary files
      await fsPromises.unlink(tempInputPath).catch(() => {});
      await fsPromises.unlink(tempOutputPath).catch(() => {});
      
      return uploadedUrl;
    } catch (error) {
      this.logger.error(`Error resizing image: ${error.message}`, error.stack);
      throw error;
    }
  }
  
  /**
   * Generate a thumbnail from a video and upload it to storage
   * 
   * @param videoUrl The URL of the video to generate a thumbnail from
   * @param options Thumbnail options
   * @returns The URL of the generated thumbnail
   */
  async generateVideoThumbnail(videoUrl: string, options: VideoThumbnailOptions): Promise<string> {
    return new Promise(async (resolve, reject) => {
      try {
        // Create a temporary directory for processing
        const tempDir = join(process.cwd(), 'temp');
        await fsPromises.mkdir(tempDir, { recursive: true });
        
        // Generate temporary file names
        const tempVideoPath = join(tempDir, `video-${Date.now()}`);
        const tempThumbnailPath = join(tempDir, `thumbnail-${Date.now()}.${options.format || 'jpeg'}`);
        
        // Download the original video
        await this.storageService.downloadFile(videoUrl, tempVideoPath);
        
        // Generate a thumbnail with FFmpeg
        ffmpeg(tempVideoPath)
          .on('error', (err) => {
            this.logger.error(`FFmpeg error: ${err.message}`, err.stack);
            reject(err);
          })
          .on('end', async () => {
            try {
              // Upload the thumbnail to storage
              const thumbnailBuffer = await fsPromises.readFile(tempThumbnailPath);
              const filename = `thumbnail-${Date.now()}.${options.format || 'jpeg'}`;
              const contentType = `image/${options.format || 'jpeg'}`;
              
              const uploadedUrl = await this.storageService.uploadFile(
                thumbnailBuffer,
                filename,
                contentType,
              );
              
              // Clean up temporary files
              await fsPromises.unlink(tempVideoPath).catch(() => {});
              await fsPromises.unlink(tempThumbnailPath).catch(() => {});
              
              resolve(uploadedUrl);
            } catch (error) {
              reject(error);
            }
          })
          .screenshots({
            timestamps: [options.time || '00:00:01'],
            filename: basename(tempThumbnailPath),
            folder: dirname(tempThumbnailPath),
            size: `${options.width || '640'}x${options.height || '360'}`,
          });
      } catch (error) {
        this.logger.error(`Error generating video thumbnail: ${error.message}`, error.stack);
        reject(error);
      }
    });
  }
  
  /**
   * Create variations of an image at different sizes and formats
   * 
   * @param imageUrl The URL of the original image
   * @param variations Array of size variations to create
   * @returns Object with URLs for each variation
   */
  async createImageVariations(
    imageUrl: string, 
    variations: { 
      name: string; 
      options: ImageResizeOptions 
    }[]
  ): Promise<Record<string, string>> {
    try {
      const results: Record<string, string> = {};
      
      for (const variation of variations) {
        const url = await this.resizeImage(imageUrl, variation.options);
        results[variation.name] = url;
      }
      
      return results;
    } catch (error) {
      this.logger.error(`Error creating image variations: ${error.message}`, error.stack);
      throw error;
    }
  }
}