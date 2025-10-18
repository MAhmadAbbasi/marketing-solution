import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StorageService } from './storage.service';
import { FileUtilsService } from './file-utils.service';

@Module({
  imports: [ConfigModule],
  providers: [StorageService, FileUtilsService],
  exports: [StorageService, FileUtilsService],
})
export class StorageModule {}