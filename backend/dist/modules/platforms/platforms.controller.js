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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlatformsController = void 0;
const common_1 = require("@nestjs/common");
const platforms_service_1 = require("./platforms.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const prisma_service_1 = require("../../prisma/prisma.service");
const encryption_service_1 = require("../../common/encryption.service");
var Platform;
(function (Platform) {
    Platform["FACEBOOK"] = "FACEBOOK";
    Platform["INSTAGRAM"] = "INSTAGRAM";
    Platform["TIKTOK"] = "TIKTOK";
    Platform["LINKEDIN"] = "LINKEDIN";
    Platform["WHATSAPP"] = "WHATSAPP";
    Platform["YOUTUBE"] = "YOUTUBE";
})(Platform || (Platform = {}));
let PlatformsController = class PlatformsController {
    platformsService;
    prisma;
    encryptionService;
    constructor(platformsService, prisma, encryptionService) {
        this.platformsService = platformsService;
        this.prisma = prisma;
        this.encryptionService = encryptionService;
    }
    async getSupportedPlatforms() {
        return Object.values(Platform);
    }
    async getAuthUrl(platform, redirectUri) {
        try {
            const authUrl = this.platformsService.getAuthUrl(platform, redirectUri);
            return { authUrl };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to generate auth URL for ${platform}: ${error.message}`, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async handleAuthCallback(req, platform, code, redirectUri) {
        try {
            const credentials = await this.platformsService.handleAuthCallback(platform, code, redirectUri);
            const encryptedAccessToken = this.encryptionService.encrypt(credentials.accessToken);
            let encryptedRefreshToken = null;
            if (credentials.refreshToken) {
                encryptedRefreshToken = this.encryptionService.encrypt(credentials.refreshToken);
            }
            const existingAccount = await this.prisma.socialAccount.findFirst({
                where: {
                    userId: req.user.id,
                    platform,
                    accountId: credentials.platformUserId,
                },
            });
            if (existingAccount) {
                const updatedAccount = await this.prisma.socialAccount.update({
                    where: { id: existingAccount.id },
                    data: {
                        accessToken: encryptedAccessToken,
                        refreshToken: encryptedRefreshToken,
                        tokenExpiry: credentials.expiresAt,
                        accountName: credentials.platformUserName,
                        isActive: true,
                        lastSyncedAt: new Date(),
                    },
                });
                return {
                    success: true,
                    message: 'Social account reconnected successfully',
                    accountId: updatedAccount.id,
                };
            }
            else {
                const newAccount = await this.prisma.socialAccount.create({
                    data: {
                        userId: req.user.id,
                        platform,
                        accountId: credentials.platformUserId,
                        accountName: credentials.platformUserName,
                        accessToken: encryptedAccessToken,
                        refreshToken: encryptedRefreshToken,
                        tokenExpiry: credentials.expiresAt,
                    },
                });
                return {
                    success: true,
                    message: 'Social account connected successfully',
                    accountId: newAccount.id,
                };
            }
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to authenticate with ${platform}: ${error.message}`, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async getUserAccounts(req) {
        const accounts = await this.prisma.socialAccount.findMany({
            where: { userId: req.user.id },
            select: {
                id: true,
                platform: true,
                accountName: true,
                isActive: true,
                lastSyncedAt: true,
                createdAt: true,
            },
        });
        return accounts;
    }
    async refreshAccountToken(req, accountId) {
        const account = await this.prisma.socialAccount.findFirst({
            where: { id: accountId, userId: req.user.id },
        });
        if (!account) {
            throw new common_1.HttpException('Social account not found', common_1.HttpStatus.NOT_FOUND);
        }
        try {
            let refreshToken = account.refreshToken;
            if (refreshToken) {
                refreshToken = this.encryptionService.decrypt(refreshToken);
            }
            else {
                refreshToken = this.encryptionService.decrypt(account.accessToken);
            }
            const refreshedTokens = await this.platformsService.refreshAccessToken(account.platform, refreshToken);
            const encryptedAccessToken = this.encryptionService.encrypt(refreshedTokens.accessToken || '');
            let encryptedRefreshToken = null;
            if (refreshedTokens.refreshToken) {
                encryptedRefreshToken = this.encryptionService.encrypt(refreshedTokens.refreshToken);
            }
            await this.prisma.socialAccount.update({
                where: { id: accountId },
                data: {
                    accessToken: encryptedAccessToken,
                    refreshToken: encryptedRefreshToken,
                    tokenExpiry: refreshedTokens.expiresAt,
                    lastSyncedAt: new Date(),
                },
            });
            return { success: true, message: 'Account token refreshed successfully' };
        }
        catch (error) {
            throw new common_1.HttpException(`Failed to refresh token: ${error.message}`, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async disconnectAccount(req, accountId) {
        const account = await this.prisma.socialAccount.findFirst({
            where: { id: accountId, userId: req.user.id },
        });
        if (!account) {
            throw new common_1.HttpException('Social account not found', common_1.HttpStatus.NOT_FOUND);
        }
        await this.prisma.socialAccount.update({
            where: { id: accountId },
            data: { isActive: false },
        });
        return { success: true, message: 'Social account disconnected successfully' };
    }
};
exports.PlatformsController = PlatformsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PlatformsController.prototype, "getSupportedPlatforms", null);
__decorate([
    (0, common_1.Get)(':platform/auth-url'),
    __param(0, (0, common_1.Param)('platform')),
    __param(1, (0, common_1.Query)('redirectUri')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PlatformsController.prototype, "getAuthUrl", null);
__decorate([
    (0, common_1.Post)(':platform/auth-callback'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('platform')),
    __param(2, (0, common_1.Body)('code')),
    __param(3, (0, common_1.Body)('redirectUri')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], PlatformsController.prototype, "handleAuthCallback", null);
__decorate([
    (0, common_1.Get)('accounts'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PlatformsController.prototype, "getUserAccounts", null);
__decorate([
    (0, common_1.Post)('accounts/:id/refresh'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PlatformsController.prototype, "refreshAccountToken", null);
__decorate([
    (0, common_1.Post)('accounts/:id/disconnect'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PlatformsController.prototype, "disconnectAccount", null);
exports.PlatformsController = PlatformsController = __decorate([
    (0, common_1.Controller)('platforms'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [platforms_service_1.PlatformsService,
        prisma_service_1.PrismaService,
        encryption_service_1.EncryptionService])
], PlatformsController);
//# sourceMappingURL=platforms.controller.js.map