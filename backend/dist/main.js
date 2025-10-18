"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const app_module_1 = require("./app.module");
const prisma_service_1 = require("./prisma/prisma.service");
const path_1 = require("path");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        bodyParser: true,
    });
    const configService = app.get(config_1.ConfigService);
    const frontendUrl = configService.get('frontend.url');
    app.enableCors({
        origin: frontendUrl ? [frontendUrl, 'http://localhost:4200'] : true,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
    }));
    app.setGlobalPrefix('api');
    const prismaService = app.get(prisma_service_1.PrismaService);
    await prismaService.enableShutdownHooks(app);
    const localStoragePath = configService.get('storage.local.path', './uploads');
    app.useStaticAssets((0, path_1.join)(process.cwd(), localStoragePath), {
        prefix: configService.get('storage.local.url', '/uploads'),
    });
    app.use('/api/uploads', (req, res, next) => {
        next();
    });
    const port = configService.get('port') || 3000;
    const host = configService.get('host') || '0.0.0.0';
    await app.listen(port, host);
    console.log(`Asentyx Marketing Solution API is running on: ${await app.getUrl()}`);
}
bootstrap();
//# sourceMappingURL=main.js.map