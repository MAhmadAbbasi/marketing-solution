import { StorageService } from '../common/storage.service';
import { ConfigService } from '@nestjs/config';
export declare class UploadsService {
    private readonly storageService;
    private readonly configService;
    private readonly localUploadsPath;
    constructor(storageService: StorageService, configService: ConfigService);
    fileExists(fileUrl: string): Promise<boolean>;
}
