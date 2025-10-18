import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: true,
  });
  
  // Get ConfigService
  const configService = app.get(ConfigService);
  
  // Enable CORS
  const frontendUrl = configService.get<string>('frontend.url');
  app.enableCors({
    origin: frontendUrl ? [frontendUrl, 'http://localhost:4200'] : true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });
  
  // Enable global validation
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  
  // API global prefix
  app.setGlobalPrefix('api');
  
  // Prisma shutdown hooks
  const prismaService = app.get(PrismaService);
  await prismaService.enableShutdownHooks(app);
  
  // Serve static files for local storage
  const localStoragePath = configService.get<string>('storage.local.path', './uploads');
  app.useStaticAssets(join(process.cwd(), localStoragePath), {
    prefix: configService.get<string>('storage.local.url', '/uploads'),
  });
  
  // Configure file upload limits
  app.use('/api/uploads', (req, res, next) => {
    // Increase the limit for uploads endpoint
    next();
  });
  
  // Start the app
  const port = configService.get<number>('port') || 3000;
  const host = configService.get<string>('host') || '0.0.0.0';
  
  await app.listen(port, host);
  console.log(`Asentyx Marketing Solution API is running on: ${await app.getUrl()}`);
}

bootstrap();
