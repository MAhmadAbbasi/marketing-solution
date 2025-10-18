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
var LinkedInConnector_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LinkedInConnector = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let LinkedInConnector = LinkedInConnector_1 = class LinkedInConnector {
    configService;
    logger = new common_1.Logger(LinkedInConnector_1.name);
    apiUrl = 'https://api.linkedin.com/v2';
    marketingApiUrl = 'https://api.linkedin.com/v2/adAnalyticsV2';
    constructor(configService) {
        this.configService = configService;
    }
    get clientId() {
        return this.configService.get('LINKEDIN_CLIENT_ID') || '';
    }
    get clientSecret() {
        return this.configService.get('LINKEDIN_CLIENT_SECRET') || '';
    }
    get isDemoMode() {
        return this.clientId === 'your_linkedin_client_id' || !this.clientId || !this.clientSecret;
    }
    getAuthUrl(redirectUri) {
        if (this.isDemoMode) {
            return `${redirectUri}?code=demo_code_linkedin&state=linkedin_demo`;
        }
        const scopes = [
            'r_liteprofile',
            'r_emailaddress',
            'w_member_social',
            'w_organization_social',
            'rw_organization_admin',
            'r_organization_social',
        ].join(' ');
        return `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${this.clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=linkedin&scope=${encodeURIComponent(scopes)}`;
    }
    async handleAuthCallback(code, redirectUri) {
        if (this.isDemoMode && code === 'demo_code_linkedin') {
            return {
                accessToken: 'demo_linkedin_access_token_' + Date.now(),
                refreshToken: 'demo_linkedin_refresh_token_' + Date.now(),
                expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
                tokenType: 'bearer',
                platformUserId: 'demo_linkedin_user_789',
                platformUserName: 'Demo LinkedIn Professional',
                profileImageUrl: 'https://via.placeholder.com/150/0077B5/FFFFFF?text=LI',
                additionalData: {
                    organizations: [
                        {
                            id: 'demo_org_789',
                            name: 'Demo LinkedIn Company',
                            logoUrl: 'https://via.placeholder.com/100/0077B5/FFFFFF?text=CO'
                        }
                    ],
                },
            };
        }
        try {
            const tokenResponse = await axios_1.default.post('https://www.linkedin.com/oauth/v2/accessToken', null, {
                params: {
                    grant_type: 'authorization_code',
                    code,
                    redirect_uri: redirectUri,
                    client_id: this.clientId,
                    client_secret: this.clientSecret,
                },
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            const { access_token, expires_in, refresh_token } = tokenResponse.data;
            const expiresAt = new Date(Date.now() + expires_in * 1000);
            const profileResponse = await axios_1.default.get(`${this.apiUrl}/me`, {
                headers: {
                    Authorization: `Bearer ${access_token}`,
                },
            });
            const { id, localizedFirstName, localizedLastName } = profileResponse.data;
            const pictureResponse = await axios_1.default.get(`${this.apiUrl}/me?projection=(id,profilePicture(displayImage~:playableStreams))`, {
                headers: {
                    Authorization: `Bearer ${access_token}`,
                },
            });
            let profileImageUrl = undefined;
            if (pictureResponse.data.profilePicture &&
                pictureResponse.data.profilePicture['displayImage~'] &&
                pictureResponse.data.profilePicture['displayImage~'].elements &&
                pictureResponse.data.profilePicture['displayImage~'].elements.length > 0) {
                profileImageUrl =
                    pictureResponse.data.profilePicture['displayImage~'].elements[0].identifiers[0].identifier;
            }
            let additionalData = {};
            try {
                const organizationsResponse = await axios_1.default.get(`${this.apiUrl}/organizationAcls?q=roleAssignee&role=ADMINISTRATOR`, {
                    headers: {
                        Authorization: `Bearer ${access_token}`,
                    },
                });
                if (organizationsResponse.data.elements &&
                    organizationsResponse.data.elements.length > 0) {
                    const organizationIds = organizationsResponse.data.elements.map((element) => element.organization);
                    const organizationsDetailsPromises = organizationIds.map((orgUrn) => {
                        const organizationId = orgUrn.split(':').pop();
                        return axios_1.default.get(`${this.apiUrl}/organizations/${organizationId}`, {
                            headers: {
                                Authorization: `Bearer ${access_token}`,
                            },
                        });
                    });
                    const organizationsDetails = await Promise.all(organizationsDetailsPromises);
                    additionalData = {
                        organizations: organizationsDetails.map(response => response.data),
                    };
                }
            }
            catch (error) {
                this.logger.warn('Error fetching LinkedIn organization pages', error);
            }
            return {
                accessToken: access_token,
                refreshToken: refresh_token,
                expiresAt,
                platformUserId: id,
                platformUserName: `${localizedFirstName} ${localizedLastName}`,
                profileImageUrl,
                additionalData,
            };
        }
        catch (error) {
            this.logger.error('Error during LinkedIn authentication', error);
            throw error;
        }
    }
    async refreshAccessToken(refreshToken) {
        try {
            const tokenResponse = await axios_1.default.post('https://www.linkedin.com/oauth/v2/accessToken', null, {
                params: {
                    grant_type: 'refresh_token',
                    refresh_token: refreshToken,
                    client_id: this.clientId,
                    client_secret: this.clientSecret,
                },
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            const { access_token, expires_in, refresh_token: new_refresh_token } = tokenResponse.data;
            const expiresAt = new Date(Date.now() + expires_in * 1000);
            return {
                accessToken: access_token,
                refreshToken: new_refresh_token,
                expiresAt,
            };
        }
        catch (error) {
            this.logger.error('Error refreshing LinkedIn access token', error);
            throw error;
        }
    }
    async postContent(accountId, content) {
        try {
            const account = await this.getAccountDetails(accountId);
            if (!account) {
                throw new Error(`Account with ID ${accountId} not found`);
            }
            const { accessToken, platformAccountId, accountType } = account;
            let postPayload = {};
            if (accountType === 'person') {
                postPayload.author = `urn:li:person:${platformAccountId}`;
            }
            else if (accountType === 'organization') {
                postPayload.author = `urn:li:organization:${platformAccountId}`;
            }
            else {
                throw new Error(`Unsupported LinkedIn account type: ${accountType}`);
            }
            if (content.mediaUrls && content.mediaUrls.length > 0) {
                if (this.isImageUrl(content.mediaUrls[0])) {
                    const mediaId = await this.uploadImage(accessToken, postPayload.author, content.mediaUrls[0]);
                    postPayload.content = {
                        contentEntities: [
                            {
                                entityLocation: mediaId,
                                thumbnails: [
                                    {
                                        resolvedUrl: content.mediaUrls[0],
                                    },
                                ],
                            },
                        ],
                        title: content.title || '',
                    };
                    postPayload.text = {
                        text: content.text || '',
                    };
                    postPayload.visibility = 'PUBLIC';
                }
                else if (this.isVideoUrl(content.mediaUrls[0])) {
                    const mediaId = await this.uploadVideo(accessToken, postPayload.author, content.mediaUrls[0]);
                    postPayload.content = {
                        contentEntities: [
                            {
                                entity: mediaId,
                            },
                        ],
                        title: content.title || '',
                    };
                    postPayload.text = {
                        text: content.text || '',
                    };
                    postPayload.visibility = 'PUBLIC';
                }
            }
            else {
                postPayload = {
                    author: postPayload.author,
                    lifecycleState: 'PUBLISHED',
                    specificContent: {
                        'com.linkedin.ugc.ShareContent': {
                            shareCommentary: {
                                text: content.text || '',
                            },
                            shareMediaCategory: 'NONE',
                        },
                    },
                    visibility: {
                        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
                    },
                };
            }
            const response = await axios_1.default.post(`${this.apiUrl}/ugcPosts`, postPayload, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            const postId = response.data.id;
            const urnParts = postId.split(':');
            const postActivityId = urnParts[urnParts.length - 1];
            return {
                platformPostId: postId,
                status: 'success',
                postUrl: `https://www.linkedin.com/feed/update/${postActivityId}/`,
            };
        }
        catch (error) {
            this.logger.error(`Error posting to LinkedIn: ${error.message}`, error.stack);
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
            const { accessToken } = account;
            const defaultMetrics = [
                'impressions',
                'clicks',
                'likes',
                'comments',
                'shares',
                'engagement',
            ];
            const metricsToFetch = metrics.length > 0 ? metrics : defaultMetrics;
            const response = await axios_1.default.get(`${this.apiUrl}/socialActions/${postId}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'X-Restli-Protocol-Version': '2.0.0',
                },
            });
            const now = new Date();
            const analyticsData = [];
            if (response.data) {
                const data = response.data;
                if (metricsToFetch.includes('likes') && data.likesSummary) {
                    analyticsData.push({
                        metricName: 'likes',
                        value: data.likesSummary.totalLikes || 0,
                        timestamp: now,
                        postId,
                        platformSpecificId: postId,
                    });
                }
                if (metricsToFetch.includes('comments') && data.commentsSummary) {
                    analyticsData.push({
                        metricName: 'comments',
                        value: data.commentsSummary.totalComments || 0,
                        timestamp: now,
                        postId,
                        platformSpecificId: postId,
                    });
                }
                if (metricsToFetch.includes('shares') && data.sharesSummary) {
                    analyticsData.push({
                        metricName: 'shares',
                        value: data.sharesSummary.totalShares || 0,
                        timestamp: now,
                        postId,
                        platformSpecificId: postId,
                    });
                }
            }
            if (account.accountType === 'organization') {
                try {
                    const shareStatistics = await axios_1.default.get(`${this.apiUrl}/organizationalEntityShareStatistics?q=organizationalEntity&organizationalEntity=${postId}`, {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                    });
                    if (shareStatistics.data.elements && shareStatistics.data.elements.length > 0) {
                        const stats = shareStatistics.data.elements[0];
                        if (metricsToFetch.includes('impressions') && stats.totalShareStatistics && stats.totalShareStatistics.impressionCount) {
                            analyticsData.push({
                                metricName: 'impressions',
                                value: stats.totalShareStatistics.impressionCount,
                                timestamp: now,
                                postId,
                                platformSpecificId: postId,
                            });
                        }
                        if (metricsToFetch.includes('clicks') && stats.totalShareStatistics && stats.totalShareStatistics.clickCount) {
                            analyticsData.push({
                                metricName: 'clicks',
                                value: stats.totalShareStatistics.clickCount,
                                timestamp: now,
                                postId,
                                platformSpecificId: postId,
                            });
                        }
                        if (metricsToFetch.includes('engagement') && stats.totalShareStatistics && stats.totalShareStatistics.engagement) {
                            analyticsData.push({
                                metricName: 'engagement',
                                value: stats.totalShareStatistics.engagement,
                                timestamp: now,
                                postId,
                                platformSpecificId: postId,
                            });
                        }
                    }
                }
                catch (error) {
                    this.logger.warn(`Error fetching LinkedIn share statistics: ${error.message}`);
                }
            }
            return analyticsData;
        }
        catch (error) {
            this.logger.error(`Error getting LinkedIn post analytics: ${error.message}`, error.stack);
            return [];
        }
    }
    async getAccountAnalytics(accountId, startDate, endDate) {
        try {
            const account = await this.getAccountDetails(accountId);
            if (!account) {
                throw new Error(`Account with ID ${accountId} not found`);
            }
            const { accessToken, platformAccountId, accountType } = account;
            if (accountType === 'organization') {
                const organizationUrn = `urn:li:organization:${platformAccountId}`;
                const startTimestamp = startDate.getTime();
                const endTimestamp = endDate.getTime();
                const followerResponse = await axios_1.default.get(`${this.apiUrl}/organizationalEntityFollowerStatistics?q=organizationalEntity&organizationalEntity=${organizationUrn}&timeIntervals.timeGranularityType=DAY&timeIntervals.timeRange.start=${startTimestamp}&timeIntervals.timeRange.end=${endTimestamp}`, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                });
                const pageResponse = await axios_1.default.get(`${this.apiUrl}/organizationPageStatistics?q=organizationalEntity&organizationalEntity=${organizationUrn}&timeIntervals.timeGranularityType=DAY&timeIntervals.timeRange.start=${startTimestamp}&timeIntervals.timeRange.end=${endTimestamp}`, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                });
                const analyticsData = [];
                if (followerResponse.data.elements &&
                    followerResponse.data.elements.length > 0 &&
                    followerResponse.data.elements[0].followerCountsByTimeRange &&
                    followerResponse.data.elements[0].followerCountsByTimeRange.length > 0) {
                    const followerStats = followerResponse.data.elements[0].followerCountsByTimeRange;
                    for (const stat of followerStats) {
                        const timestamp = new Date(stat.timeRange.start);
                        analyticsData.push({
                            metricName: 'follower_count',
                            value: stat.followerCounts.organizationalFollowerCounts.totalFollowerCount,
                            timestamp,
                            platformSpecificId: platformAccountId,
                        });
                    }
                }
                if (pageResponse.data.elements &&
                    pageResponse.data.elements.length > 0 &&
                    pageResponse.data.elements[0].pageStatisticsByTimeRange &&
                    pageResponse.data.elements[0].pageStatisticsByTimeRange.length > 0) {
                    const pageStats = pageResponse.data.elements[0].pageStatisticsByTimeRange;
                    for (const stat of pageStats) {
                        const timestamp = new Date(stat.timeRange.start);
                        analyticsData.push({
                            metricName: 'page_views',
                            value: stat.pageStatistics.views.allPageViews.pageViews,
                            timestamp,
                            platformSpecificId: platformAccountId,
                        });
                        analyticsData.push({
                            metricName: 'unique_visitors',
                            value: stat.pageStatistics.views.allPageViews.uniqueVisitors,
                            timestamp,
                            platformSpecificId: platformAccountId,
                        });
                    }
                }
                return analyticsData;
            }
            return [];
        }
        catch (error) {
            this.logger.error(`Error getting LinkedIn account analytics: ${error.message}`, error.stack);
            return [];
        }
    }
    async getAccountDetails(accountId) {
        return {
            accessToken: 'mock_token',
            platformAccountId: 'mock_platform_id',
            accountType: 'organization',
        };
    }
    async getPostAccount(postId) {
        return {
            accessToken: 'mock_token',
            platformAccountId: 'mock_platform_id',
            accountType: 'organization',
        };
    }
    async uploadImage(accessToken, author, imageUrl) {
        try {
            const registerResponse = await axios_1.default.post(`${this.apiUrl}/assets?action=registerUpload`, {
                registerUploadRequest: {
                    recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
                    owner: author,
                    serviceRelationships: [
                        {
                            relationshipType: 'OWNER',
                            identifier: 'urn:li:service:linkedin.com',
                        },
                    ],
                },
            }, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            const uploadUrl = registerResponse.data.value.uploadMechanism['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'].uploadUrl;
            const assetId = registerResponse.data.value.asset;
            const imageResponse = await axios_1.default.get(imageUrl, {
                responseType: 'arraybuffer',
            });
            await axios_1.default.put(uploadUrl, imageResponse.data, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/octet-stream',
                },
            });
            return assetId;
        }
        catch (error) {
            this.logger.error(`Error uploading image to LinkedIn: ${error.message}`, error.stack);
            throw error;
        }
    }
    async uploadVideo(accessToken, author, videoUrl) {
        try {
            const registerResponse = await axios_1.default.post(`${this.apiUrl}/assets?action=registerUpload`, {
                registerUploadRequest: {
                    recipes: ['urn:li:digitalmediaRecipe:feedshare-video'],
                    owner: author,
                    serviceRelationships: [
                        {
                            relationshipType: 'OWNER',
                            identifier: 'urn:li:service:linkedin.com',
                        },
                    ],
                },
            }, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            const uploadUrl = registerResponse.data.value.uploadMechanism['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'].uploadUrl;
            const assetId = registerResponse.data.value.asset;
            const videoResponse = await axios_1.default.get(videoUrl, {
                responseType: 'arraybuffer',
            });
            await axios_1.default.put(uploadUrl, videoResponse.data, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/octet-stream',
                },
            });
            return assetId;
        }
        catch (error) {
            this.logger.error(`Error uploading video to LinkedIn: ${error.message}`, error.stack);
            throw error;
        }
    }
    isImageUrl(url) {
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
        return imageExtensions.some(ext => url.toLowerCase().endsWith(ext));
    }
    isVideoUrl(url) {
        const videoExtensions = ['.mp4', '.mov', '.avi', '.wmv', '.flv', '.webm'];
        return videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
    }
};
exports.LinkedInConnector = LinkedInConnector;
exports.LinkedInConnector = LinkedInConnector = LinkedInConnector_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], LinkedInConnector);
//# sourceMappingURL=linkedin.connector.js.map