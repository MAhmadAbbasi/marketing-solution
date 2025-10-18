import { Module } from '@nestjs/common';
import { StorageModule } from '../common/storage.module';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [StorageModule, ConfigModule],
  controllers: [UploadsController],
  providers: [UploadsService],
  exports: [UploadsService],
})
export class UploadsModule {}