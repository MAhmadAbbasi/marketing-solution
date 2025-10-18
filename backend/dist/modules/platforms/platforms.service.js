"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PlatformsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlatformsService = void 0;
const common_1 = require("@nestjs/common");
const meta_connector_1 = require("./meta/meta.connector");
const tiktok_connector_1 = require("./tiktok/tiktok.connector");
const linkedin_connector_1 = require("./linkedin/linkedin.connector");
const enums_1 = require("../../interfaces/enums");
let PlatformsService = PlatformsService_1 = class PlatformsService {
    metaConnector;
    tiktokConnector;
    linkedinConnector;
    logger = new common_1.Logger(PlatformsService_1.name);
    constructor(metaConnector, tiktokConnector, linkedinConnector) {
        this.metaConnector = metaConnector;
        this.tiktokConnector = tiktokConnector;
        this.linkedinConnector = linkedinConnector;
    }
    getPlatformConnector(platform) {
        switch (platform) {
            case enums_1.Platform.FACEBOOK:
            case enums_1.Platform.INSTAGRAM:
                return this.metaConnector;
            case enums_1.Platform.TIKTOK:
                return this.tiktokConnector;
            case enums_1.Platform.LINKEDIN:
                return this.linkedinConnector;
            default:
                throw new Error(`Unsupported platform: ${platform}`);
        }
    }
    getAuthUrl(platform, redirectUri) {
        const connector = this.getPlatformConnector(platform);
        return connector.getAuthUrl(redirectUri);
    }
    async handleAuthCallback(platform, code, redirectUri) {
        const connector = this.getPlatformConnector(platform);
        return connector.handleAuthCallback(code, redirectUri);
    }
    async refreshAccessToken(platform, refreshToken) {
        const connector = this.getPlatformConnector(platform);
        return connector.refreshAccessToken(refreshToken);
    }
    async postContent(platform, accountId, content) {
        const connector = this.getPlatformConnector(platform);
        return connector.postContent(accountId, content);
    }
    async getPostAnalytics(platform, postId, metrics) {
        const connector = this.getPlatformConnector(platform);
        return connector.getPostAnalytics(postId, metrics);
    }
    async getAccountAnalytics(platform, accountId, startDate, endDate) {
        const connector = this.getPlatformConnector(platform);
        return connector.getAccountAnalytics(accountId, startDate, endDate);
    }
};
exports.PlatformsService = PlatformsService;
exports.PlatformsService = PlatformsService = PlatformsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [meta_connector_1.MetaConnector,
        tiktok_connector_1.TikTokConnector,
        linkedin_connector_1.LinkedInConnector])
], PlatformsService);
//# sourceMappingURL=platforms.service.js.map