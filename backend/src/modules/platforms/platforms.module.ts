import { Module } from '@nestjs/common';
import { MetaModule } from './meta/meta.module';
import { TikTokModule } from './tiktok/tiktok.module';
import { LinkedInModule } from './linkedin/linkedin.module';
import { PlatformsService } from './platforms.service';
import { PlatformsController } from './platforms.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [
    MetaModule,
    TikTokModule,
    LinkedInModule,
    PrismaModule,
    CommonModule,
    // Other platform modules will be added here
    // WhatsAppModule,
    // YouTubeModule,
  ],
  controllers: [PlatformsController],
  providers: [PlatformsService],
  exports: [
    MetaModule,
    TikTokModule,
    LinkedInModule,
    PlatformsService,
    // Other platform modules will be added here
    // WhatsAppModule,
    // YouTubeModule,
  ],
})
export class PlatformsModule {}