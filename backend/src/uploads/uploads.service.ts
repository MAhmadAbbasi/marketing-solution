import { Injectable } from '@nestjs/common';
import { existsSync } from 'fs';
import { join } from 'path';
import { StorageService, StorageProvider } from '../common/storage.service';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class UploadsService {
  private readonly localUploadsPath: string;

  constructor(
    private readonly storageService: StorageService,
    private readonly configService: ConfigService,
  ) {
    this.localUploadsPath = this.configService.get<string>('storage.local.path', './uploads');
  }

  /**
   * Check if a file exists in the storage
   * 
   * @param fileUrl The URL or path of the file to check
   * @returns Whether the file exists
   */
  async fileExists(fileUrl: string): Promise<boolean> {
    try {
      // Extract provider from storage service
      const provider = (this.storageService as any).provider;
      
      if (provider === StorageProvider.LOCAL) {
        // For local storage, check if the file exists on disk
        const localFilePath = join(this.localUploadsPath, fileUrl.split('/').pop() || '');
        return existsSync(localFilePath);
      } else {
        // For cloud storage, make a HEAD request to check if the file exists
        try {
          await axios.head(fileUrl);
          return true;
        } catch (error) {
          return false;
        }
      }
    } catch (error) {
      return false;
    }
  }
}