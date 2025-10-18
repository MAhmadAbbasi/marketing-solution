import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LinkedInConnector } from './linkedin.connector';

@Module({
  imports: [ConfigModule],
  providers: [LinkedInConnector],
  exports: [LinkedInConnector],
})
export class LinkedInModule {}