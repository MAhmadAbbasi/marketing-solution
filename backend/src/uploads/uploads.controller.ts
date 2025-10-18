import { 
  Controller, 
  Post, 
  Get, 
  Param, 
  UseInterceptors, 
  UploadedFile, 
  StreamableFile, 
  Res, 
  Body, 
  Delete,
  Query
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { StorageService } from '../common/storage.service';
import { FileUtilsService, ImageResizeOptions, VideoThumbnailOptions } from '../common/file-utils.service';
import { UploadsService } from './uploads.service';
import { Readable } from 'stream';

@Controller('uploads')
export class UploadsController {
  constructor(
    private readonly storageService: StorageService,
    private readonly fileUtilsService: FileUtilsService,
    private readonly uploadsService: UploadsService
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    const url = await this.storageService.uploadFile(
      file.buffer,
      file.originalname,
      file.mimetype,
    );

    return {
      url,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
    };
  }

  @Post('from-url')
  async uploadFileFromUrl(@Body() body: { url: string; fileName?: string }) {
    const url = await this.storageService.uploadFileFromUrl(body.url, body.fileName);

    return {
      url,
      originalUrl: body.url,
    };
  }

  @Get(':fileUrl')
  async getFile(
    @Param('fileUrl') fileUrl: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    // Create a temporary file path for download
    const stream = await this.storageService.getFileReadStream(fileUrl);
    
    // Set content type based on file extension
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
    
    // Return streamable file
    return new StreamableFile(stream as Readable);
  }

  @Post('resize')
  async resizeImage(@Body() body: { url: string; options: ImageResizeOptions }) {
    const resizedImageUrl = await this.fileUtilsService.resizeImage(
      body.url,
      body.options,
    );
    
    return {
      originalUrl: body.url,
      resizedUrl: resizedImageUrl,
      options: body.options,
    };
  }

  @Post('thumbnail')
  async generateThumbnail(@Body() body: { url: string; options: VideoThumbnailOptions }) {
    const thumbnailUrl = await this.fileUtilsService.generateVideoThumbnail(
      body.url,
      body.options,
    );
    
    return {
      originalUrl: body.url,
      thumbnailUrl: thumbnailUrl,
      options: body.options,
    };
  }

  @Post('variations')
  async createVariations(
    @Body() 
    body: { 
      url: string; 
      variations: { name: string; options: ImageResizeOptions }[] 
    }
  ) {
    const variations = await this.fileUtilsService.createImageVariations(
      body.url,
      body.variations,
    );
    
    return {
      originalUrl: body.url,
      variations,
    };
  }

  @Get('exists')
  async fileExists(@Query('url') fileUrl: string) {
    const exists = await this.uploadsService.fileExists(fileUrl);
    return { exists, url: fileUrl };
  }

  @Delete(':fileUrl')
  async deleteFile(@Param('fileUrl') fileUrl: string) {
    await this.storageService.deleteFile(fileUrl);
    return { success: true };
  }
}