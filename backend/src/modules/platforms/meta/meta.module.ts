import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MetaConnector } from './meta.connector';

@Module({
  imports: [ConfigModule],
  providers: [MetaConnector],
  exports: [MetaConnector],
})
export class MetaModule {}