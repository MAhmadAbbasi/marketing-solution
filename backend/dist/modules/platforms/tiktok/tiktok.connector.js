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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var TikTokConnector_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TikTokConnector = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let TikTokConnector = TikTokConnector_1 = class TikTokConnector {
    configService;
    logger = new common_1.Logger(TikTokConnector_1.name);
    apiUrl = 'https://open.tiktokapis.com/v2';
    businessApiUrl = 'https://business-api.tiktok.com/open_api/v1.3';
    constructor(configService) {
        this.configService = configService;
    }
    get clientKey() {
        return this.configService.get('TIKTOK_CLIENT_KEY') || '';
    }
    get clientSecret() {
        return this.configService.get('TIKTOK_CLIENT_SECRET') || '';
    }
    get isDemoMode() {
        return this.clientKey === 'your_tiktok_client_key' || !this.clientKey || !this.clientSecret;
    }
    getAuthUrl(redirectUri) {
        if (this.isDemoMode) {
            return `${redirectUri}?code=demo_code_tiktok&state=tiktok_demo`;
        }
        const scopes = [
            'user.info.basic',
            'video.list',
            'video.upload',
            'video.publish',
            'business.profile',
            'business.video.publish',
        ].join(',');
        return `https://www.tiktok.com/v2/auth/authorize?client_key=${this.clientKey}&response_type=code&scope=${encodeURIComponent(scopes)}&redirect_uri=${encodeURIComponent(redirectUri)}&state=tiktok`;
    }
    async handleAuthCallback(code, redirectUri) {
        if (this.isDemoMode && code === 'demo_code_tiktok') {
            return {
                accessToken: 'demo_tiktok_access_token_' + Date.now(),
                refreshToken: 'demo_tiktok_refresh_token_' + Date.now(),
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                tokenType: 'bearer',
                platformUserId: 'demo_tiktok_user_456',
                platformUserName: 'Demo TikTok Creator',
                profileImageUrl: 'https://via.placeholder.com/150/FF0050/FFFFFF?text=TT',
                additionalData: {
                    businessAccount: {
                        id: 'demo_business_456',
                        name: 'Demo TikTok Business'
                    },
                },
            };
        }
        try {
            const tokenResponse = await axios_1.default.post(`${this.apiUrl}/oauth/token`, {
                client_key: this.clientKey,
                client_secret: this.clientSecret,
                code,
                grant_type: 'authorization_code',
                redirect_uri: redirectUri,
            }, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            const { access_token, refresh_token, expires_in, open_id } = tokenResponse.data.data;
            const expiresAt = new Date(Date.now() + expires_in * 1000);
            const userResponse = await axios_1.default.get(`${this.apiUrl}/user/info/`, {
                params: {
                    fields: 'open_id,union_id,avatar_url,display_name',
                },
                headers: {
                    Authorization: `Bearer ${access_token}`,
                },
            });
            const { avatar_url, display_name } = userResponse.data.data;
            let additionalData = {};
            try {
                const businessAccountResponse = await axios_1.default.get(`${this.businessApiUrl}/business/get/`, {
                    headers: {
                        'Access-Token': access_token,
                    },
                });
                additionalData = {
                    businessAccount: businessAccountResponse.data.data,
                };
            }
            catch (error) {
                this.logger.warn('Error fetching TikTok business account', error);
            }
            return {
                accessToken: access_token,
                refreshToken: refresh_token,
                expiresAt,
                platformUserId: open_id,
                platformUserName: display_name,
                profileImageUrl: avatar_url,
                additionalData,
            };
        }
        catch (error) {
            this.logger.error('Error during TikTok authentication', error);
            throw error;
        }
    }
    async refreshAccessToken(refreshToken) {
        try {
            const tokenResponse = await axios_1.default.post(`${this.apiUrl}/oauth/token`, {
                client_key: this.clientKey,
                client_secret: this.clientSecret,
                grant_type: 'refresh_token',
                refresh_token: refreshToken,
            }, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            const { access_token, refresh_token, expires_in } = tokenResponse.data.data;
            const expiresAt = new Date(Date.now() + expires_in * 1000);
            return {
                accessToken: access_token,
                refreshToken: refresh_token,
                expiresAt,
            };
        }
        catch (error) {
            this.logger.error('Error refreshing TikTok access token', error);
            throw error;
        }
    }
    async postContent(accountId, content) {
        try {
            const account = await this.getAccountDetails(accountId);
            if (!account) {
                throw new Error(`Account with ID ${accountId} not found`);
            }
            const { accessToken, platformAccountId } = account;
            if (!content.mediaUrls || content.mediaUrls.length === 0) {
                throw new Error('TikTok requires at least one video file');
            }
            const mediaUrl = content.mediaUrls[0];
            if (!this.isVideoUrl(mediaUrl)) {
                throw new Error('TikTok only supports video content');
            }
            const initUploadResponse = await axios_1.default.post(`${this.apiUrl}/video/init`, {
                source_info: {
                    source: 'PULL_FROM_URL',
                    video_url: mediaUrl,
                },
            }, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            const uploadId = initUploadResponse.data.data.upload_id;
            let uploadStatus = '';
            let attempts = 0;
            const maxAttempts = 10;
            while (uploadStatus !== 'READY' && attempts < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, 2000));
                const statusResponse = await axios_1.default.post(`${this.apiUrl}/video/status`, {
                    upload_id: uploadId,
                }, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                });
                uploadStatus = statusResponse.data.data.status;
                attempts++;
                if (uploadStatus === 'FAILED') {
                    throw new Error('Error uploading video to TikTok');
                }
            }
            if (uploadStatus !== 'READY') {
                throw new Error('Timeout waiting for video upload');
            }
            const publishResponse = await axios_1.default.post(`${this.apiUrl}/video/publish`, {
                upload_id: uploadId,
                title: content.text || '',
                privacy_level: 'PUBLIC',
                branded_content_type: 'ORGANIC',
            }, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            const publishData = publishResponse.data.data;
            return {
                platformPostId: publishData.video_id,
                status: 'success',
                postUrl: `https://www.tiktok.com/@${publishData.video_owner}/video/${publishData.video_id}`,
                additionalData: publishData,
            };
        }
        catch (error) {
            this.logger.error(`Error posting to TikTok: ${error.message}`, error.stack);
            return {
                platformPostId: '',
                status: 'failed',
                error: error.message,
            };
        }
    }
    async getPostAnalytics(postId, metrics) {
        try {
            const account = await this.getPostAccount(postId);
            if (!account) {
                throw new Error(`Account for post ID ${postId} not found`);
            }
            const { accessToken, platformAccountId } = account;
            const defaultMetrics = ['video_view_count', 'like_count', 'comment_count', 'share_count'];
            const metricsToFetch = metrics.length > 0 ? metrics : defaultMetrics;
            const response = await axios_1.default.post(`${this.apiUrl}/video/data`, {
                video_ids: [postId],
                fields: metricsToFetch,
            }, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            if (!response.data.data.videos || response.data.data.videos.length === 0) {
                return [];
            }
            const videoData = response.data.data.videos[0];
            const now = new Date();
            return metricsToFetch.map(metric => ({
                metricName: metric,
                value: videoData[metric] || 0,
                timestamp: now,
                postId,
                platformSpecificId: postId,
            }));
        }
        catch (error) {
            this.logger.error(`Error getting TikTok post analytics: ${error.message}`, error.stack);
            return [];
        }
    }
    async getAccountAnalytics(accountId, startDate, endDate) {
        try {
            const account = await this.getAccountDetails(accountId);
            if (!account) {
                throw new Error(`Account with ID ${accountId} not found`);
            }
            const { accessToken, platformAccountId } = account;
            const formatDate = (date) => date.toISOString().split('T')[0];
            const response = await axios_1.default.get(`${this.businessApiUrl}/report/audience/get/`, {
                params: {
                    advertiser_id: platformAccountId,
                    start_date: formatDate(startDate),
                    end_date: formatDate(endDate),
                    metrics: JSON.stringify([
                        'profile_visitor_count',
                        'profile_view_count',
                        'follower_count',
                        'follower_num',
                        'video_views_total',
                        'engagement_rate',
                    ]),
                    granularity: 'DAY',
                },
                headers: {
                    'Access-Token': accessToken,
                },
            });
            const analyticsData = [];
            const data = response.data.data;
            if (!data || !data.list || data.list.length === 0) {
                return [];
            }
            for (const item of data.list) {
                const date = new Date(item.date);
                for (const metric of Object.keys(item.metrics)) {
                    analyticsData.push({
                        metricName: metric,
                        value: item.metrics[metric],
                        timestamp: date,
                        platformSpecificId: platformAccountId,
                    });
                }
            }
            return analyticsData;
        }
        catch (error) {
            this.logger.error(`Error getting TikTok account analytics: ${error.message}`, error.stack);
            return [];
        }
    }
    async getAccountDetails(accountId) {
        return {
            accessToken: 'mock_token',
            platformAccountId: 'mock_platform_id',
        };
    }
    async getPostAccount(postId) {
        return {
            accessToken: 'mock_token',
            platformAccountId: 'mock_platform_id',
        };
    }
    isVideoUrl(url) {
        const videoExtensions = ['.mp4', '.mov', '.avi', '.wmv', '.flv', '.webm'];
        return videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
    }
};
exports.TikTokConnector = TikTokConnector;
exports.TikTokConnector = TikTokConnector = TikTokConnector_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], TikTokConnector);
//# sourceMappingURL=tiktok.connector.js.map