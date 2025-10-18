import { INestApplication, Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    super({
      log: process.env.NODE_ENV === 'development' 
        ? ['query', 'info', 'warn', 'error']
        : ['error'],
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async enableShutdownHooks(app: INestApplication) {
    // Remove middleware that might not be supported in this version
    
    process.on('SIGINT', async () => {
      await app.close();
      await this.$disconnect();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      await app.close();
      await this.$disconnect();
      process.exit(0);
    });
  }
}