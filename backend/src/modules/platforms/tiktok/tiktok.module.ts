import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TikTokConnector } from './tiktok.connector';

@Module({
  imports: [ConfigModule],
  providers: [TikTokConnector],
  exports: [TikTokConnector],
})
export class TikTokModule {}