declare const _default: () => {
    port: number;
    host: string;
    jwt: {
        secret: string;
        accessExpiration: number;
        refreshExpiration: number;
    };
    throttle: {
        ttl: number;
        limit: number;
    };
    logging: {
        level: string;
    };
    database: {
        url: string | undefined;
    };
    aws: {
        accessKeyId: string | undefined;
        secretAccessKey: string | undefined;
        region: string | undefined;
        s3Bucket: string | undefined;
    };
    azure: {
        connectionString: string | undefined;
        container: string | undefined;
    };
    encryption: {
        key: string | undefined;
    };
    storage: {
        provider: string;
        local: {
            path: string;
            url: string;
        };
    };
    meta: {
        appId: string | undefined;
        appSecret: string | undefined;
        redirectUri: string | undefined;
    };
    tiktok: {
        clientKey: string | undefined;
        clientSecret: string | undefined;
        redirectUri: string | undefined;
    };
    linkedin: {
        clientId: string | undefined;
        clientSecret: string | undefined;
        redirectUri: string | undefined;
    };
    youtube: {
        clientId: string | undefined;
        clientSecret: string | undefined;
        redirectUri: string | undefined;
    };
    whatsapp: {
        businessId: string | undefined;
        token: string | undefined;
        phoneNumberId: string | undefined;
    };
};
export default _default;
