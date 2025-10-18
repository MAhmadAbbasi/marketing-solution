import { ConfigService } from '@nestjs/config';
export declare enum StorageProvider {
    LOCAL = "local",
    AWS_S3 = "aws_s3",
    AZURE_BLOB = "azure_blob"
}
export declare class StorageService {
    private readonly configService;
    private readonly logger;
    private readonly s3Client?;
    private readonly azureBlobClient?;
    private readonly provider;
    private readonly s3Bucket;
    private readonly azureContainer;
    private readonly localUploadsPath;
    private readonly localUploadsUrl;
    constructor(configService: ConfigService);
    uploadFile(buffer: Buffer, fileName: string, contentType: string): Promise<string>;
    uploadFileFromUrl(url: string, fileName?: string): Promise<string>;
    downloadFile(fileUrl: string, destination: string): Promise<void>;
    deleteFile(fileUrl: string): Promise<void>;
    getFileReadStream(fileUrl: string): Promise<NodeJS.ReadableStream>;
    private getLocalFilePath;
    private extractKeyFromUrl;
}
