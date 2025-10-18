import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { BlobServiceClient } from '@azure/storage-blob';
import { randomUUID } from 'crypto';
import { createReadStream, createWriteStream, promises as fsPromises, existsSync, mkdirSync } from 'fs';
import { pipeline } from 'stream/promises';
import * as path from 'path';
import axios from 'axios';

export enum StorageProvider {
  LOCAL = 'local',
  AWS_S3 = 'aws_s3',
  AZURE_BLOB = 'azure_blob',
}

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3Client?: S3Client;
  private readonly azureBlobClient?: BlobServiceClient;
  private readonly provider: StorageProvider;
  private readonly s3Bucket: string = '';
  private readonly azureContainer: string = '';
  private readonly localUploadsPath: string = '';
  private readonly localUploadsUrl: string = '';

  constructor(private readonly configService: ConfigService) {
    // Determine which storage provider to use
    const storageType = this.configService.get<string>('storage.provider', 'local');
    
    // Set up local storage provider
    if (storageType === 'local' || (!storageType && !this.configService.get<string>('aws.accessKeyId') && !this.configService.get<string>('azure.connectionString'))) {
      this.provider = StorageProvider.LOCAL;
      this.localUploadsPath = this.configService.get<string>('storage.local.path', './uploads');
      this.localUploadsUrl = this.configService.get<string>('storage.local.url', '/uploads');
      
      // Create uploads directory if it doesn't exist
      if (!existsSync(this.localUploadsPath)) {
        mkdirSync(this.localUploadsPath, { recursive: true });
      }

      this.logger.log(`Using LOCAL storage provider with path: ${this.localUploadsPath}`);
    } 
    // Set up AWS S3 provider
    else if (storageType === 'aws_s3' || this.configService.get<string>('aws.accessKeyId')) {
      this.provider = StorageProvider.AWS_S3;
      const accessKeyId = this.configService.get<string>('aws.accessKeyId');
      const secretAccessKey = this.configService.get<string>('aws.secretAccessKey');
      const region = this.configService.get<string>('aws.region');
      
      if (!accessKeyId || !secretAccessKey) {
        throw new Error('AWS S3 storage provider selected but credentials are missing');
      }
      
      this.s3Client = new S3Client({
        region: region || 'us-east-1', 
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
      
      this.s3Bucket = this.configService.get<string>('aws.s3Bucket') || '';
      if (!this.s3Bucket) {
        throw new Error('AWS S3 bucket name is missing');
      }
      
      this.logger.log(`Using AWS S3 storage provider with bucket: ${this.s3Bucket}`);
    } 
    // Set up Azure Blob provider
    else if (storageType === 'azure_blob' || this.configService.get<string>('azure.connectionString')) {
      this.provider = StorageProvider.AZURE_BLOB;
      const connectionString = this.configService.get<string>('azure.connectionString');
      
      if (!connectionString) {
        throw new Error('Azure Blob storage provider selected but connection string is missing');
      }
      
      this.azureBlobClient = BlobServiceClient.fromConnectionString(connectionString);
      this.azureContainer = this.configService.get<string>('azure.container') || '';
      
      if (!this.azureContainer) {
        throw new Error('Azure Blob container name is missing');
      }
      
      this.logger.log(`Using AZURE BLOB storage provider with container: ${this.azureContainer}`);
    } else {
      throw new Error('No valid storage provider configuration found');
    }
  }

  /**
   * Upload a file to the configured storage provider
   * 
   * @param buffer The file buffer to upload
   * @param fileName Original file name
   * @param contentType The content type of the file
   * @returns The URL of the uploaded file
   */
  async uploadFile(
    buffer: Buffer,
    fileName: string,
    contentType: string,
  ): Promise<string> {
    try {
      // Generate a unique file key
      const fileKey = `${Date.now()}-${randomUUID()}-${fileName}`;
      
      if (this.provider === StorageProvider.LOCAL) {
        // Store file locally
        const filePath = path.join(this.localUploadsPath, fileKey);
        await fsPromises.writeFile(filePath, buffer);
        return `${this.localUploadsUrl}/${fileKey}`;
      }
      else if (this.provider === StorageProvider.AWS_S3 && this.s3Client) {
        // Upload to AWS S3
        await this.s3Client.send(
          new PutObjectCommand({
            Bucket: this.s3Bucket,
            Key: fileKey,
            Body: buffer,
            ContentType: contentType,
          }),
        );
        
        return `https://${this.s3Bucket}.s3.amazonaws.com/${fileKey}`;
      } else if (this.provider === StorageProvider.AZURE_BLOB && this.azureBlobClient) {
        // Upload to Azure Blob Storage
        const containerClient = this.azureBlobClient.getContainerClient(this.azureContainer);
        const blockBlobClient = containerClient.getBlockBlobClient(fileKey);
        
        await blockBlobClient.upload(buffer, buffer.length, {
          blobHTTPHeaders: { blobContentType: contentType },
        });
        
        return blockBlobClient.url;
      } else {
        throw new Error('No storage provider configured');
      }
    } catch (error) {
      this.logger.error(`Failed to upload file: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Upload a file from a URL
   * 
   * @param url The URL of the file to upload
   * @param fileName Optional custom filename
   * @returns The URL of the uploaded file
   */
  async uploadFileFromUrl(url: string, fileName?: string): Promise<string> {
    try {
      // Download the file from the URL
      const response = await axios.get(url, {
        responseType: 'arraybuffer',
      });
      
      const buffer = Buffer.from(response.data);
      const contentType = response.headers['content-type'] || 'application/octet-stream';
      
      // Extract the filename from the URL if not provided
      const defaultFileName = fileName || path.basename(new URL(url).pathname);
      
      // Upload the downloaded file
      return this.uploadFile(buffer, defaultFileName, contentType);
    } catch (error) {
      this.logger.error(`Failed to upload file from URL: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Download a file from the configured storage provider
   * 
   * @param fileUrl The URL or path of the file to download
   * @param destination The local path to save the file to
   */
  async downloadFile(fileUrl: string, destination: string): Promise<void> {
    try {
      if (this.provider === StorageProvider.LOCAL) {
        // For local storage, copy the file
        const localFilePath = this.getLocalFilePath(fileUrl);
        const destinationDir = path.dirname(destination);
        
        // Create the destination directory if it doesn't exist
        if (!existsSync(destinationDir)) {
          mkdirSync(destinationDir, { recursive: true });
        }
        
        await fsPromises.copyFile(localFilePath, destination);
      }
      else if (this.provider === StorageProvider.AWS_S3 && this.s3Client) {
        // Download from AWS S3
        const fileKey = this.extractKeyFromUrl(fileUrl);
        const response = await this.s3Client.send(
          new GetObjectCommand({
            Bucket: this.s3Bucket,
            Key: fileKey,
          }),
        );
        
        // Create the destination directory if it doesn't exist
        const destinationDir = path.dirname(destination);
        if (!existsSync(destinationDir)) {
          mkdirSync(destinationDir, { recursive: true });
        }
        
        // Stream the file to the destination
        await pipeline(
          response.Body as any,
          createWriteStream(destination),
        );
      } else if (this.provider === StorageProvider.AZURE_BLOB && this.azureBlobClient) {
        // Download from Azure Blob Storage
        const fileKey = this.extractKeyFromUrl(fileUrl);
        const containerClient = this.azureBlobClient.getContainerClient(this.azureContainer);
        const blockBlobClient = containerClient.getBlockBlobClient(fileKey);
        
        // Create the destination directory if it doesn't exist
        const destinationDir = path.dirname(destination);
        if (!existsSync(destinationDir)) {
          mkdirSync(destinationDir, { recursive: true });
        }
        
        await blockBlobClient.downloadToFile(destination);
      } else {
        throw new Error('No storage provider configured');
      }
    } catch (error) {
      this.logger.error(`Failed to download file: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Delete a file from the configured storage provider
   * 
   * @param fileUrl The URL or path of the file to delete
   */
  async deleteFile(fileUrl: string): Promise<void> {
    try {
      if (this.provider === StorageProvider.LOCAL) {
        // Delete local file
        const localFilePath = this.getLocalFilePath(fileUrl);
        await fsPromises.unlink(localFilePath);
      }
      else if (this.provider === StorageProvider.AWS_S3 && this.s3Client) {
        // Delete from AWS S3
        const fileKey = this.extractKeyFromUrl(fileUrl);
        await this.s3Client.send(
          new DeleteObjectCommand({
            Bucket: this.s3Bucket,
            Key: fileKey,
          }),
        );
      } else if (this.provider === StorageProvider.AZURE_BLOB && this.azureBlobClient) {
        // Delete from Azure Blob Storage
        const fileKey = this.extractKeyFromUrl(fileUrl);
        const containerClient = this.azureBlobClient.getContainerClient(this.azureContainer);
        const blockBlobClient = containerClient.getBlockBlobClient(fileKey);
        
        await blockBlobClient.delete();
      } else {
        throw new Error('No storage provider configured');
      }
    } catch (error) {
      this.logger.error(`Failed to delete file: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get a file's read stream from the configured storage provider
   * 
   * @param fileUrl The URL or path of the file
   * @returns A readable stream of the file
   */
  async getFileReadStream(fileUrl: string): Promise<NodeJS.ReadableStream> {
    try {
      if (this.provider === StorageProvider.LOCAL) {
        // Return a read stream for the local file
        const localFilePath = this.getLocalFilePath(fileUrl);
        return createReadStream(localFilePath);
      }
      else if (this.provider === StorageProvider.AWS_S3 && this.s3Client) {
        // Get read stream from AWS S3
        const fileKey = this.extractKeyFromUrl(fileUrl);
        const response = await this.s3Client.send(
          new GetObjectCommand({
            Bucket: this.s3Bucket,
            Key: fileKey,
          }),
        );
        
        return response.Body as any;
      } else if (this.provider === StorageProvider.AZURE_BLOB && this.azureBlobClient) {
        // Get read stream from Azure Blob Storage
        const fileKey = this.extractKeyFromUrl(fileUrl);
        const containerClient = this.azureBlobClient.getContainerClient(this.azureContainer);
        const blockBlobClient = containerClient.getBlockBlobClient(fileKey);
        
        const response = await blockBlobClient.download();
        return response.readableStreamBody as any;
      } else {
        throw new Error('No storage provider configured');
      }
    } catch (error) {
      this.logger.error(`Failed to get file read stream: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get the file's local path from a URL (for local storage provider)
   * 
   * @param url The URL to get the local path from
   * @returns The local file path
   */
  private getLocalFilePath(url: string): string {
    // Extract the filename from the URL path
    const urlPath = new URL(url, 'http://localhost').pathname;
    const filename = urlPath.startsWith(this.localUploadsUrl)
      ? urlPath.slice(this.localUploadsUrl.length)
      : urlPath;
    
    // Join the uploads path with the filename
    return path.join(this.localUploadsPath, filename);
  }

  /**
   * Extract the file key from a storage URL
   * 
   * @param url The URL to extract the key from
   * @returns The file key
   */
  private extractKeyFromUrl(url: string): string {
    if (this.provider === StorageProvider.AWS_S3) {
      // Extract key from S3 URL
      const s3UrlPattern = new RegExp(`https://${this.s3Bucket}.s3.amazonaws.com/(.+)`);
      const match = url.match(s3UrlPattern);
      
      if (match && match[1]) {
        return match[1];
      }
    } else if (this.provider === StorageProvider.AZURE_BLOB) {
      // Extract key from Azure URL
      const azureUrlPattern = new RegExp(`https://.+\\.blob\\.core\\.windows\\.net/${this.azureContainer}/(.+)`);
      const match = url.match(azureUrlPattern);
      
      if (match && match[1]) {
        return match[1];
      }
    }
    
    throw new Error(`Could not extract file key from URL: ${url}`);
  }
}