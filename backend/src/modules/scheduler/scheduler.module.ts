import { Module } from '@nestjs/common';
import { SchedulerService } from './scheduler.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { ContentModule } from '../content/content.module';
import { PlatformsModule } from '../platforms/platforms.module';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [
    PrismaModule,
    ContentModule,
    PlatformsModule,
    CommonModule,
  ],
  providers: [SchedulerService],
  exports: [SchedulerService],
})
export class SchedulerModule {}