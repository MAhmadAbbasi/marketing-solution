import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { PlatformsService } from './platforms.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PrismaService } from '../../prisma/prisma.service';
import { EncryptionService } from '../../common/encryption.service';

// We'll use this type until we can properly import Platform from Prisma
enum Platform {
  FACEBOOK = 'FACEBOOK',
  INSTAGRAM = 'INSTAGRAM',
  TIKTOK = 'TIKTOK',
  LINKEDIN = 'LINKEDIN',
  WHATSAPP = 'WHATSAPP',
  YOUTUBE = 'YOUTUBE',
}

@Controller('platforms')
@UseGuards(JwtAuthGuard)
export class PlatformsController {
  constructor(
    private readonly platformsService: PlatformsService,
    private readonly prisma: PrismaService,
    private readonly encryptionService: EncryptionService,
  ) {}

  @Get()
  async getSupportedPlatforms() {
    // Return all supported platforms
    return Object.values(Platform);
  }

  @Get(':platform/auth-url')
  async getAuthUrl(
    @Param('platform') platform: Platform,
    @Query('redirectUri') redirectUri: string,
  ) {
    try {
      const authUrl = this.platformsService.getAuthUrl(platform, redirectUri);
      return { authUrl };
    } catch (error) {
      throw new HttpException(
        `Failed to generate auth URL for ${platform}: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post(':platform/auth-callback')
  async handleAuthCallback(
    @Request() req,
    @Param('platform') platform: Platform,
    @Body('code') code: string,
    @Body('redirectUri') redirectUri: string,
  ) {
    try {
      // Get credentials from platform
      const credentials = await this.platformsService.handleAuthCallback(
        platform,
        code,
        redirectUri,
      );

      // Encrypt sensitive data
      const encryptedAccessToken = this.encryptionService.encrypt(credentials.accessToken);
      let encryptedRefreshToken: string | null = null;
      if (credentials.refreshToken) {
        encryptedRefreshToken = this.encryptionService.encrypt(credentials.refreshToken);
      }

      // Check if account already exists
      const existingAccount = await this.prisma.socialAccount.findFirst({
        where: {
          userId: req.user.id,
          platform,
          accountId: credentials.platformUserId,
        },
      });

      if (existingAccount) {
        // Update existing account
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
      } else {
        // Create new account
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
    } catch (error) {
      throw new HttpException(
        `Failed to authenticate with ${platform}: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('accounts')
  async getUserAccounts(@Request() req) {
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

  @Post('accounts/:id/refresh')
  async refreshAccountToken(@Request() req, @Param('id') accountId: string) {
    // Verify account belongs to user
    const account = await this.prisma.socialAccount.findFirst({
      where: { id: accountId, userId: req.user.id },
    });

    if (!account) {
      throw new HttpException('Social account not found', HttpStatus.NOT_FOUND);
    }

    try {
      // Decrypt refresh token
      let refreshToken = account.refreshToken;
      if (refreshToken) {
        refreshToken = this.encryptionService.decrypt(refreshToken);
      } else {
        // For platforms like Meta that don't use refresh tokens, use the access token instead
        refreshToken = this.encryptionService.decrypt(account.accessToken);
      }

      // Refresh the token
      const refreshedTokens = await this.platformsService.refreshAccessToken(
        account.platform as any,
        refreshToken,
      );

      // Encrypt and update
      const encryptedAccessToken = this.encryptionService.encrypt(refreshedTokens.accessToken || '');
      let encryptedRefreshToken: string | null = null;
      if (refreshedTokens.refreshToken) {
        encryptedRefreshToken = this.encryptionService.encrypt(refreshedTokens.refreshToken);
      }

      // Update account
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
    } catch (error) {
      throw new HttpException(
        `Failed to refresh token: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('accounts/:id/disconnect')
  async disconnectAccount(@Request() req, @Param('id') accountId: string) {
    // Verify account belongs to user
    const account = await this.prisma.socialAccount.findFirst({
      where: { id: accountId, userId: req.user.id },
    });

    if (!account) {
      throw new HttpException('Social account not found', HttpStatus.NOT_FOUND);
    }

    // We'll soft disconnect by setting isActive to false
    await this.prisma.socialAccount.update({
      where: { id: accountId },
      data: { isActive: false },
    });

    return { success: true, message: 'Social account disconnected successfully' };
  }
}