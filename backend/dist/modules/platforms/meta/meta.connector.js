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
var MetaConnector_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetaConnector = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let MetaConnector = MetaConnector_1 = class MetaConnector {
    configService;
    logger = new common_1.Logger(MetaConnector_1.name);
    apiVersion = 'v18.0';
    baseUrl = `https://graph.facebook.com/${this.apiVersion}`;
    constructor(configService) {
        this.configService = configService;
    }
    get appId() {
        const appId = this.configService.get('META_APP_ID');
        return appId || '';
    }
    get appSecret() {
        const appSecret = this.configService.get('META_APP_SECRET');
        return appSecret || '';
    }
    get isDemoMode() {
        return this.appId === 'your_meta_app_id' || !this.appId || !this.appSecret;
    }
    getAuthUrl(redirectUri) {
        if (this.isDemoMode) {
            return `${redirectUri}?code=demo_code_meta&state=meta_demo`;
        }
        const scopes = [
            'pages_show_list',
            'pages_read_engagement',
            'pages_manage_posts',
            'pages_manage_metadata',
            'instagram_basic',
            'instagram_content_publish',
            'instagram_manage_comments',
            'instagram_manage_insights',
        ].join(',');
        return `https://www.facebook.com/${this.apiVersion}/dialog/oauth?client_id=${this.appId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scopes)}&response_type=code`;
    }
    async handleAuthCallback(code, redirectUri) {
        if (this.isDemoMode && code === 'demo_code_meta') {
            return {
                accessToken: 'demo_meta_access_token_' + Date.now(),
                expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
                tokenType: 'bearer',
                platformUserId: 'demo_meta_user_123',
                platformUserName: 'Demo Meta User',
                profileImageUrl: 'https://via.placeholder.com/150/4267B2/FFFFFF?text=Meta',
                additionalData: {
                    pages: [
                        {
                            id: 'demo_page_123',
                            name: 'Demo Business Page',
                            access_token: 'demo_page_token_123',
                            instagram_business_account: {
                                id: 'demo_instagram_123'
                            }
                        }
                    ],
                },
            };
        }
        try {
            const tokenResponse = await axios_1.default.get(`${this.baseUrl}/oauth/access_token`, {
                params: {
                    client_id: this.appId,
                    client_secret: this.appSecret,
                    redirect_uri: redirectUri,
                    code,
                },
            });
            const { access_token, expires_in } = tokenResponse.data;
            const expiresAt = new Date(Date.now() + expires_in * 1000);
            const longLivedTokenResponse = await axios_1.default.get(`${this.baseUrl}/oauth/access_token`, {
                params: {
                    grant_type: 'fb_exchange_token',
                    client_id: this.appId,
                    client_secret: this.appSecret,
                    fb_exchange_token: access_token,
                },
            });
            const { access_token: longLivedToken, expires_in: longLivedExpiresIn } = longLivedTokenResponse.data;
            const longLivedExpiresAt = new Date(Date.now() + longLivedExpiresIn * 1000);
            const userResponse = await axios_1.default.get(`${this.baseUrl}/me`, {
                params: {
                    access_token: longLivedToken,
                    fields: 'id,name,picture',
                },
            });
            const { id, name, picture } = userResponse.data;
            const pagesResponse = await axios_1.default.get(`${this.baseUrl}/me/accounts`, {
                params: {
                    access_token: longLivedToken,
                },
            });
            const additionalData = {
                pages: pagesResponse.data.data,
            };
            try {
                for (const page of additionalData.pages) {
                    const instagramResponse = await axios_1.default.get(`${this.baseUrl}/${page.id}`, {
                        params: {
                            fields: 'instagram_business_account',
                            access_token: page.access_token,
                        },
                    });
                    if (instagramResponse.data.instagram_business_account) {
                        page.instagram_business_account = instagramResponse.data.instagram_business_account;
                    }
                }
            }
            catch (error) {
                this.logger.warn('Error fetching Instagram business accounts', error);
            }
            return {
                accessToken: longLivedToken,
                expiresAt: longLivedExpiresAt,
                tokenType: 'bearer',
                platformUserId: id,
                platformUserName: name,
                profileImageUrl: picture?.data?.url,
                additionalData,
            };
        }
        catch (error) {
            this.logger.error('Error during Meta authentication', error);
            throw error;
        }
    }
    async refreshAccessToken(refreshToken) {
        try {
            const tokenResponse = await axios_1.default.get(`${this.baseUrl}/oauth/access_token`, {
                params: {
                    grant_type: 'fb_exchange_token',
                    client_id: this.appId,
                    client_secret: this.appSecret,
                    fb_exchange_token: refreshToken,
                },
            });
            const { access_token, expires_in } = tokenResponse.data;
            const expiresAt = new Date(Date.now() + expires_in * 1000);
            return {
                accessToken: access_token,
                expiresAt,
            };
        }
        catch (error) {
            this.logger.error('Error refreshing Meta access token', error);
            throw error;
        }
    }
    async postContent(accountId, content) {
        try {
            const account = await this.getAccountDetails(accountId);
            if (!account) {
                throw new Error(`Account with ID ${accountId} not found`);
            }
            const { platformType, accessToken, platformAccountId } = account;
            if (platformType === 'facebook') {
                return this.postToFacebook(platformAccountId, accessToken, content);
            }
            else if (platformType === 'instagram') {
                return this.postToInstagram(platformAccountId, accessToken, content);
            }
            else {
                throw new Error(`Unsupported platform type: ${platformType}`);
            }
        }
        catch (error) {
            this.logger.error(`Error posting to Meta platform: ${error.message}`, error.stack);
            return {
                platformPostId: '',
                status: 'failed',
                error: error.message,
            };
        }
    }
    async getPostAnalytics(postId, metrics) {
        try {
            const postDetails = await this.getPostDetails(postId);
            if (postDetails.platform === 'facebook') {
                return this.getFacebookPostAnalytics(postId, postDetails.accessToken, metrics);
            }
            else if (postDetails.platform === 'instagram') {
                return this.getInstagramPostAnalytics(postId, postDetails.accessToken, metrics);
            }
            else {
                throw new Error(`Unsupported platform for post ID: ${postId}`);
            }
        }
        catch (error) {
            this.logger.error(`Error getting post analytics from Meta: ${error.message}`, error.stack);
            return [];
        }
    }
    async getAccountAnalytics(accountId, startDate, endDate) {
        try {
            const account = await this.getAccountDetails(accountId);
            if (!account) {
                throw new Error(`Account with ID ${accountId} not found`);
            }
            const { platformType, accessToken, platformAccountId } = account;
            if (platformType === 'facebook') {
                return this.getFacebookPageAnalytics(platformAccountId, accessToken, startDate, endDate);
            }
            else if (platformType === 'instagram') {
                return this.getInstagramAccountAnalytics(platformAccountId, accessToken, startDate, endDate);
            }
            else {
                throw new Error(`Unsupported platform type: ${platformType}`);
            }
        }
        catch (error) {
            this.logger.error(`Error getting account analytics from Meta: ${error.message}`, error.stack);
            return [];
        }
    }
    async getAccountDetails(accountId) {
        return {
            platformType: 'facebook',
            accessToken: 'mock_token',
            platformAccountId: 'mock_platform_id',
        };
    }
    async getPostDetails(postId) {
        return {
            platform: 'facebook',
            accessToken: 'mock_token',
        };
    }
    async postToFacebook(pageId, accessToken, content) {
        try {
            const postData = {};
            if (content.text) {
                postData.message = content.text;
            }
            if (content.mediaUrls && content.mediaUrls.length > 0) {
                if (content.mediaUrls.length === 1) {
                    const mediaUrl = content.mediaUrls[0];
                    if (this.isVideoUrl(mediaUrl)) {
                        const uploadResponse = await this.uploadVideoToFacebook(pageId, accessToken, mediaUrl, content);
                        return {
                            platformPostId: uploadResponse.id,
                            status: 'success',
                            postUrl: `https://www.facebook.com/${uploadResponse.id}`,
                        };
                    }
                    else {
                        postData.url = mediaUrl;
                        const response = await axios_1.default.post(`${this.baseUrl}/${pageId}/photos`, null, {
                            params: {
                                ...postData,
                                access_token: accessToken,
                            },
                        });
                        return {
                            platformPostId: response.data.id,
                            status: 'success',
                            postUrl: `https://www.facebook.com/${response.data.post_id || response.data.id}`,
                        };
                    }
                }
                else {
                    const mediaAttachments = await Promise.all(content.mediaUrls.map(async (url) => {
                        const response = await axios_1.default.post(`${this.baseUrl}/${pageId}/photos`, null, {
                            params: {
                                url,
                                published: false,
                                access_token: accessToken,
                            },
                        });
                        return { media_fbid: response.data.id };
                    }));
                    postData.attached_media = mediaAttachments;
                    const response = await axios_1.default.post(`${this.baseUrl}/${pageId}/feed`, null, {
                        params: {
                            ...postData,
                            access_token: accessToken,
                        },
                    });
                    return {
                        platformPostId: response.data.id,
                        status: 'success',
                        postUrl: `https://www.facebook.com/${response.data.id}`,
                    };
                }
            }
            else {
                const response = await axios_1.default.post(`${this.baseUrl}/${pageId}/feed`, null, {
                    params: {
                        ...postData,
                        access_token: accessToken,
                    },
                });
                return {
                    platformPostId: response.data.id,
                    status: 'success',
                    postUrl: `https://www.facebook.com/${response.data.id}`,
                };
            }
        }
        catch (error) {
            this.logger.error(`Error posting to Facebook: ${error.message}`, error.stack);
            return {
                platformPostId: '',
                status: 'failed',
                error: error.message,
            };
        }
    }
    async postToInstagram(instagramAccountId, accessToken, content) {
        try {
            if (!content.mediaUrls || content.mediaUrls.length === 0) {
                throw new Error('Instagram requires at least one media file');
            }
            const mediaUrl = content.mediaUrls[0];
            const caption = content.text || '';
            if (this.isVideoUrl(mediaUrl)) {
                return this.postVideoToInstagram(instagramAccountId, accessToken, mediaUrl, caption);
            }
            else {
                return this.postImageToInstagram(instagramAccountId, accessToken, mediaUrl, caption);
            }
        }
        catch (error) {
            this.logger.error(`Error posting to Instagram: ${error.message}`, error.stack);
            return {
                platformPostId: '',
                status: 'failed',
                error: error.message,
            };
        }
    }
    async postImageToInstagram(instagramAccountId, accessToken, imageUrl, caption) {
        try {
            const containerResponse = await axios_1.default.post(`${this.baseUrl}/${instagramAccountId}/media`, null, {
                params: {
                    image_url: imageUrl,
                    caption,
                    access_token: accessToken,
                },
            });
            const containerId = containerResponse.data.id;
            const publishResponse = await axios_1.default.post(`${this.baseUrl}/${instagramAccountId}/media_publish`, null, {
                params: {
                    creation_id: containerId,
                    access_token: accessToken,
                },
            });
            return {
                platformPostId: publishResponse.data.id,
                status: 'success',
                postUrl: `https://www.instagram.com/p/${publishResponse.data.id}`,
            };
        }
        catch (error) {
            this.logger.error(`Error posting image to Instagram: ${error.message}`, error.stack);
            return {
                platformPostId: '',
                status: 'failed',
                error: error.message,
            };
        }
    }
    async postVideoToInstagram(instagramAccountId, accessToken, videoUrl, caption) {
        try {
            const containerResponse = await axios_1.default.post(`${this.baseUrl}/${instagramAccountId}/media`, null, {
                params: {
                    media_type: 'VIDEO',
                    video_url: videoUrl,
                    caption,
                    access_token: accessToken,
                },
            });
            const containerId = containerResponse.data.id;
            let status = '';
            let attempts = 0;
            const maxAttempts = 10;
            while (status !== 'FINISHED' && attempts < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, 2000));
                const statusResponse = await axios_1.default.get(`${this.baseUrl}/${containerId}`, {
                    params: {
                        fields: 'status_code',
                        access_token: accessToken,
                    },
                });
                status = statusResponse.data.status_code;
                attempts++;
                if (status === 'ERROR') {
                    throw new Error('Error processing video for Instagram');
                }
            }
            if (status !== 'FINISHED') {
                throw new Error('Timeout waiting for video processing');
            }
            const publishResponse = await axios_1.default.post(`${this.baseUrl}/${instagramAccountId}/media_publish`, null, {
                params: {
                    creation_id: containerId,
                    access_token: accessToken,
                },
            });
            return {
                platformPostId: publishResponse.data.id,
                status: 'success',
                postUrl: `https://www.instagram.com/p/${publishResponse.data.id}`,
            };
        }
        catch (error) {
            this.logger.error(`Error posting video to Instagram: ${error.message}`, error.stack);
            return {
                platformPostId: '',
                status: 'failed',
                error: error.message,
            };
        }
    }
    async uploadVideoToFacebook(pageId, accessToken, videoUrl, content) {
        try {
            const response = await axios_1.default.post(`${this.baseUrl}/${pageId}/videos`, null, {
                params: {
                    file_url: videoUrl,
                    description: content.text || '',
                    title: content.title || '',
                    access_token: accessToken,
                },
            });
            return response.data;
        }
        catch (error) {
            this.logger.error(`Error uploading video to Facebook: ${error.message}`, error.stack);
            throw error;
        }
    }
    async getFacebookPostAnalytics(postId, accessToken, metrics) {
        try {
            const defaultMetrics = [
                'post_impressions',
                'post_engaged_users',
                'post_reactions_by_type_total',
                'post_clicks',
            ];
            const metricsToFetch = metrics.length > 0 ? metrics : defaultMetrics;
            const response = await axios_1.default.get(`${this.baseUrl}/${postId}/insights`, {
                params: {
                    metric: metricsToFetch.join(','),
                    access_token: accessToken,
                },
            });
            return response.data.data.map(metric => ({
                metricName: metric.name,
                value: metric.values[0].value,
                timestamp: new Date(metric.values[0].end_time),
                postId,
                platformSpecificId: postId,
            }));
        }
        catch (error) {
            this.logger.error(`Error getting Facebook post analytics: ${error.message}`, error.stack);
            return [];
        }
    }
    async getInstagramPostAnalytics(postId, accessToken, metrics) {
        try {
            const defaultMetrics = [
                'impressions',
                'reach',
                'engagement',
                'saved',
            ];
            const metricsToFetch = metrics.length > 0 ? metrics : defaultMetrics;
            const response = await axios_1.default.get(`${this.baseUrl}/${postId}/insights`, {
                params: {
                    metric: metricsToFetch.join(','),
                    access_token: accessToken,
                },
            });
            return response.data.data.map(metric => ({
                metricName: metric.name,
                value: metric.values[0].value,
                timestamp: new Date(metric.values[0].end_time),
                postId,
                platformSpecificId: postId,
            }));
        }
        catch (error) {
            this.logger.error(`Error getting Instagram post analytics: ${error.message}`, error.stack);
            return [];
        }
    }
    async getFacebookPageAnalytics(pageId, accessToken, startDate, endDate) {
        try {
            const metrics = [
                'page_impressions',
                'page_engaged_users',
                'page_fan_adds',
                'page_views_total',
            ];
            const period = 'day';
            const response = await axios_1.default.get(`${this.baseUrl}/${pageId}/insights`, {
                params: {
                    metric: metrics.join(','),
                    period,
                    since: Math.floor(startDate.getTime() / 1000),
                    until: Math.floor(endDate.getTime() / 1000),
                    access_token: accessToken,
                },
            });
            const analyticsData = [];
            for (const metric of response.data.data) {
                for (const value of metric.values) {
                    analyticsData.push({
                        metricName: metric.name,
                        value: typeof value.value === 'object' ? JSON.stringify(value.value) : value.value,
                        timestamp: new Date(value.end_time),
                        platformSpecificId: pageId,
                    });
                }
            }
            return analyticsData;
        }
        catch (error) {
            this.logger.error(`Error getting Facebook page analytics: ${error.message}`, error.stack);
            return [];
        }
    }
    async getInstagramAccountAnalytics(instagramAccountId, accessToken, startDate, endDate) {
        try {
            const metrics = [
                'impressions',
                'reach',
                'profile_views',
                'follower_count',
            ];
            const period = 'day';
            const response = await axios_1.default.get(`${this.baseUrl}/${instagramAccountId}/insights`, {
                params: {
                    metric: metrics.join(','),
                    period,
                    since: Math.floor(startDate.getTime() / 1000),
                    until: Math.floor(endDate.getTime() / 1000),
                    access_token: accessToken,
                },
            });
            const analyticsData = [];
            for (const metric of response.data.data) {
                for (const value of metric.values) {
                    analyticsData.push({
                        metricName: metric.name,
                        value: typeof value.value === 'object' ? JSON.stringify(value.value) : value.value,
                        timestamp: new Date(value.end_time),
                        platformSpecificId: instagramAccountId,
                    });
                }
            }
            return analyticsData;
        }
        catch (error) {
            this.logger.error(`Error getting Instagram account analytics: ${error.message}`, error.stack);
            return [];
        }
    }
    isVideoUrl(url) {
        const videoExtensions = ['.mp4', '.mov', '.avi', '.wmv', '.flv', '.webm'];
        return videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
    }
};
exports.MetaConnector = MetaConnector;
exports.MetaConnector = MetaConnector = MetaConnector_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], MetaConnector);
//# sourceMappingURL=meta.connector.js.map