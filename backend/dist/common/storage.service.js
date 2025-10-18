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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var StorageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageService = exports.StorageProvider = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const client_s3_1 = require("@aws-sdk/client-s3");
const storage_blob_1 = require("@azure/storage-blob");
const crypto_1 = require("crypto");
const fs_1 = require("fs");
const promises_1 = require("stream/promises");
const path = __importStar(require("path"));
const axios_1 = __importDefault(require("axios"));
var StorageProvider;
(function (StorageProvider) {
    StorageProvider["LOCAL"] = "local";
    StorageProvider["AWS_S3"] = "aws_s3";
    StorageProvider["AZURE_BLOB"] = "azure_blob";
})(StorageProvider || (exports.StorageProvider = StorageProvider = {}));
let StorageService = StorageService_1 = class StorageService {
    configService;
    logger = new common_1.Logger(StorageService_1.name);
    s3Client;
    azureBlobClient;
    provider;
    s3Bucket = '';
    azureContainer = '';
    localUploadsPath = '';
    localUploadsUrl = '';
    constructor(configService) {
        this.configService = configService;
        const storageType = this.configService.get('storage.provider', 'local');
        if (storageType === 'local' || (!storageType && !this.configService.get('aws.accessKeyId') && !this.configService.get('azure.connectionString'))) {
            this.provider = StorageProvider.LOCAL;
            this.localUploadsPath = this.configService.get('storage.local.path', './uploads');
            this.localUploadsUrl = this.configService.get('storage.local.url', '/uploads');
            if (!(0, fs_1.existsSync)(this.localUploadsPath)) {
                (0, fs_1.mkdirSync)(this.localUploadsPath, { recursive: true });
            }
            this.logger.log(`Using LOCAL storage provider with path: ${this.localUploadsPath}`);
        }
        else if (storageType === 'aws_s3' || this.configService.get('aws.accessKeyId')) {
            this.provider = StorageProvider.AWS_S3;
            const accessKeyId = this.configService.get('aws.accessKeyId');
            const secretAccessKey = this.configService.get('aws.secretAccessKey');
            const region = this.configService.get('aws.region');
            if (!accessKeyId || !secretAccessKey) {
                throw new Error('AWS S3 storage provider selected but credentials are missing');
            }
            this.s3Client = new client_s3_1.S3Client({
                region: region || 'us-east-1',
                credentials: {
                    accessKeyId,
                    secretAccessKey,
                },
            });
            this.s3Bucket = this.configService.get('aws.s3Bucket') || '';
            if (!this.s3Bucket) {
                throw new Error('AWS S3 bucket name is missing');
            }
            this.logger.log(`Using AWS S3 storage provider with bucket: ${this.s3Bucket}`);
        }
        else if (storageType === 'azure_blob' || this.configService.get('azure.connectionString')) {
            this.provider = StorageProvider.AZURE_BLOB;
            const connectionString = this.configService.get('azure.connectionString');
            if (!connectionString) {
                throw new Error('Azure Blob storage provider selected but connection string is missing');
            }
            this.azureBlobClient = storage_blob_1.BlobServiceClient.fromConnectionString(connectionString);
            this.azureContainer = this.configService.get('azure.container') || '';
            if (!this.azureContainer) {
                throw new Error('Azure Blob container name is missing');
            }
            this.logger.log(`Using AZURE BLOB storage provider with container: ${this.azureContainer}`);
        }
        else {
            throw new Error('No valid storage provider configuration found');
        }
    }
    async uploadFile(buffer, fileName, contentType) {
        try {
            const fileKey = `${Date.now()}-${(0, crypto_1.randomUUID)()}-${fileName}`;
            if (this.provider === StorageProvider.LOCAL) {
                const filePath = path.join(this.localUploadsPath, fileKey);
                await fs_1.promises.writeFile(filePath, buffer);
                return `${this.localUploadsUrl}/${fileKey}`;
            }
            else if (this.provider === StorageProvider.AWS_S3 && this.s3Client) {
                await this.s3Client.send(new client_s3_1.PutObjectCommand({
                    Bucket: this.s3Bucket,
                    Key: fileKey,
                    Body: buffer,
                    ContentType: contentType,
                }));
                return `https://${this.s3Bucket}.s3.amazonaws.com/${fileKey}`;
            }
            else if (this.provider === StorageProvider.AZURE_BLOB && this.azureBlobClient) {
                const containerClient = this.azureBlobClient.getContainerClient(this.azureContainer);
                const blockBlobClient = containerClient.getBlockBlobClient(fileKey);
                await blockBlobClient.upload(buffer, buffer.length, {
                    blobHTTPHeaders: { blobContentType: contentType },
                });
                return blockBlobClient.url;
            }
            else {
                throw new Error('No storage provider configured');
            }
        }
        catch (error) {
            this.logger.error(`Failed to upload file: ${error.message}`, error.stack);
            throw error;
        }
    }
    async uploadFileFromUrl(url, fileName) {
        try {
            const response = await axios_1.default.get(url, {
                responseType: 'arraybuffer',
            });
            const buffer = Buffer.from(response.data);
            const contentType = response.headers['content-type'] || 'application/octet-stream';
            const defaultFileName = fileName || path.basename(new URL(url).pathname);
            return this.uploadFile(buffer, defaultFileName, contentType);
        }
        catch (error) {
            this.logger.error(`Failed to upload file from URL: ${error.message}`, error.stack);
            throw error;
        }
    }
    async downloadFile(fileUrl, destination) {
        try {
            if (this.provider === StorageProvider.LOCAL) {
                const localFilePath = this.getLocalFilePath(fileUrl);
                const destinationDir = path.dirname(destination);
                if (!(0, fs_1.existsSync)(destinationDir)) {
                    (0, fs_1.mkdirSync)(destinationDir, { recursive: true });
                }
                await fs_1.promises.copyFile(localFilePath, destination);
            }
            else if (this.provider === StorageProvider.AWS_S3 && this.s3Client) {
                const fileKey = this.extractKeyFromUrl(fileUrl);
                const response = await this.s3Client.send(new client_s3_1.GetObjectCommand({
                    Bucket: this.s3Bucket,
                    Key: fileKey,
                }));
                const destinationDir = path.dirname(destination);
                if (!(0, fs_1.existsSync)(destinationDir)) {
                    (0, fs_1.mkdirSync)(destinationDir, { recursive: true });
                }
                await (0, promises_1.pipeline)(response.Body, (0, fs_1.createWriteStream)(destination));
            }
            else if (this.provider === StorageProvider.AZURE_BLOB && this.azureBlobClient) {
                const fileKey = this.extractKeyFromUrl(fileUrl);
                const containerClient = this.azureBlobClient.getContainerClient(this.azureContainer);
                const blockBlobClient = containerClient.getBlockBlobClient(fileKey);
                const destinationDir = path.dirname(destination);
                if (!(0, fs_1.existsSync)(destinationDir)) {
                    (0, fs_1.mkdirSync)(destinationDir, { recursive: true });
                }
                await blockBlobClient.downloadToFile(destination);
            }
            else {
                throw new Error('No storage provider configured');
            }
        }
        catch (error) {
            this.logger.error(`Failed to download file: ${error.message}`, error.stack);
            throw error;
        }
    }
    async deleteFile(fileUrl) {
        try {
            if (this.provider === StorageProvider.LOCAL) {
                const localFilePath = this.getLocalFilePath(fileUrl);
                await fs_1.promises.unlink(localFilePath);
            }
            else if (this.provider === StorageProvider.AWS_S3 && this.s3Client) {
                const fileKey = this.extractKeyFromUrl(fileUrl);
                await this.s3Client.send(new client_s3_1.DeleteObjectCommand({
                    Bucket: this.s3Bucket,
                    Key: fileKey,
                }));
            }
            else if (this.provider === StorageProvider.AZURE_BLOB && this.azureBlobClient) {
                const fileKey = this.extractKeyFromUrl(fileUrl);
                const containerClient = this.azureBlobClient.getContainerClient(this.azureContainer);
                const blockBlobClient = containerClient.getBlockBlobClient(fileKey);
                await blockBlobClient.delete();
            }
            else {
                throw new Error('No storage provider configured');
            }
        }
        catch (error) {
            this.logger.error(`Failed to delete file: ${error.message}`, error.stack);
            throw error;
        }
    }
    async getFileReadStream(fileUrl) {
        try {
            if (this.provider === StorageProvider.LOCAL) {
                const localFilePath = this.getLocalFilePath(fileUrl);
                return (0, fs_1.createReadStream)(localFilePath);
            }
            else if (this.provider === StorageProvider.AWS_S3 && this.s3Client) {
                const fileKey = this.extractKeyFromUrl(fileUrl);
                const response = await this.s3Client.send(new client_s3_1.GetObjectCommand({
                    Bucket: this.s3Bucket,
                    Key: fileKey,
                }));
                return response.Body;
            }
            else if (this.provider === StorageProvider.AZURE_BLOB && this.azureBlobClient) {
                const fileKey = this.extractKeyFromUrl(fileUrl);
                const containerClient = this.azureBlobClient.getContainerClient(this.azureContainer);
                const blockBlobClient = containerClient.getBlockBlobClient(fileKey);
                const response = await blockBlobClient.download();
                return response.readableStreamBody;
            }
            else {
                throw new Error('No storage provider configured');
            }
        }
        catch (error) {
            this.logger.error(`Failed to get file read stream: ${error.message}`, error.stack);
            throw error;
        }
    }
    getLocalFilePath(url) {
        const urlPath = new URL(url, 'http://localhost').pathname;
        const filename = urlPath.startsWith(this.localUploadsUrl)
            ? urlPath.slice(this.localUploadsUrl.length)
            : urlPath;
        return path.join(this.localUploadsPath, filename);
    }
    extractKeyFromUrl(url) {
        if (this.provider === StorageProvider.AWS_S3) {
            const s3UrlPattern = new RegExp(`https://${this.s3Bucket}.s3.amazonaws.com/(.+)`);
            const match = url.match(s3UrlPattern);
            if (match && match[1]) {
                return match[1];
            }
        }
        else if (this.provider === StorageProvider.AZURE_BLOB) {
            const azureUrlPattern = new RegExp(`https://.+\\.blob\\.core\\.windows\\.net/${this.azureContainer}/(.+)`);
            const match = url.match(azureUrlPattern);
            if (match && match[1]) {
                return match[1];
            }
        }
        throw new Error(`Could not extract file key from URL: ${url}`);
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = StorageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], StorageService);
//# sourceMappingURL=storage.service.js.map