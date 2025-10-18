"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = () => ({
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || '0.0.0.0',
    jwt: {
        secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
        accessExpiration: parseInt(process.env.JWT_ACCESS_EXPIRATION || '3600', 10),
        refreshExpiration: parseInt(process.env.JWT_REFRESH_EXPIRATION || '604800', 10),
    },
    throttle: {
        ttl: parseInt(process.env.THROTTLE_TTL || '60', 10),
        limit: parseInt(process.env.THROTTLE_LIMIT || '20', 10),
    },
    logging: {
        level: process.env.LOG_LEVEL || 'info',
    },
    database: {
        url: process.env.DATABASE_URL,
    },
    aws: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        region: process.env.AWS_REGION,
        s3Bucket: process.env.AWS_S3_BUCKET,
    },
    azure: {
        connectionString: process.env.AZURE_STORAGE_CONNECTION_STRING,
        container: process.env.AZURE_STORAGE_CONTAINER,
    },
    encryption: {
        key: process.env.ENCRYPTION_KEY,
    },
    storage: {
        provider: process.env.STORAGE_PROVIDER || 'local',
        local: {
            path: process.env.LOCAL_STORAGE_PATH || './uploads',
            url: process.env.LOCAL_STORAGE_URL || '/uploads',
        },
    },
    meta: {
        appId: process.env.META_APP_ID,
        appSecret: process.env.META_APP_SECRET,
        redirectUri: process.env.META_REDIRECT_URI,
    },
    tiktok: {
        clientKey: process.env.TIKTOK_CLIENT_KEY,
        clientSecret: process.env.TIKTOK_CLIENT_SECRET,
        redirectUri: process.env.TIKTOK_REDIRECT_URI,
    },
    linkedin: {
        clientId: process.env.LINKEDIN_CLIENT_ID,
        clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
        redirectUri: process.env.LINKEDIN_REDIRECT_URI,
    },
    youtube: {
        clientId: process.env.YOUTUBE_CLIENT_ID,
        clientSecret: process.env.YOUTUBE_CLIENT_SECRET,
        redirectUri: process.env.YOUTUBE_REDIRECT_URI,
    },
    whatsapp: {
        businessId: process.env.WHATSAPP_BUSINESS_ID,
        token: process.env.WHATSAPP_TOKEN,
        phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
    },
});
//# sourceMappingURL=configuration.js.map