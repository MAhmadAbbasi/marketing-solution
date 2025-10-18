import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EncryptionService } from './encryption.service';
import { StorageService } from './storage.service';

@Module({
  imports: [ConfigModule],
  providers: [EncryptionService, StorageService],
  exports: [EncryptionService, StorageService],
})
export class CommonModule {}