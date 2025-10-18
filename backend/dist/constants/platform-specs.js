"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PLATFORM_SPECIFICATIONS = void 0;
const enums_1 = require("../interfaces/enums");
exports.PLATFORM_SPECIFICATIONS = {
    [enums_1.Platform.INSTAGRAM]: {
        platform: enums_1.Platform.INSTAGRAM,
        imageDimensions: [
            { width: 1080, height: 1080, format: 'square' },
            { width: 1080, height: 1350, format: 'portrait' },
            { width: 1080, height: 566, format: 'landscape' },
            { width: 1080, height: 1920, format: 'story' },
        ],
        videoDimensions: [
            { width: 1080, height: 1080, format: 'square' },
            { width: 1080, height: 1920, format: 'reels' },
            { width: 1080, height: 1920, format: 'story' },
        ],
        supportedMediaTypes: ['IMAGE', 'VIDEO', 'CAROUSEL'],
        maxVideoDuration: 60,
        maxCharacters: 2200,
    },
    [enums_1.Platform.FACEBOOK]: {
        platform: enums_1.Platform.FACEBOOK,
        imageDimensions: [
            { width: 1200, height: 630, format: 'link' },
            { width: 1080, height: 1080, format: 'square' },
            { width: 1200, height: 628, format: 'landscape' },
        ],
        videoDimensions: [
            { width: 1280, height: 720, format: 'landscape' },
            { width: 1080, height: 1080, format: 'square' },
            { width: 1080, height: 1920, format: 'vertical' },
        ],
        supportedMediaTypes: ['IMAGE', 'VIDEO', 'CAROUSEL', 'TEXT'],
        maxVideoDuration: 240 * 60,
        maxCharacters: 63206,
    },
    [enums_1.Platform.TIKTOK]: {
        platform: enums_1.Platform.TIKTOK,
        imageDimensions: [
            { width: 1080, height: 1920, format: 'vertical' },
        ],
        videoDimensions: [
            { width: 1080, height: 1920, format: 'vertical' },
        ],
        supportedMediaTypes: ['VIDEO'],
        maxVideoDuration: 180,
        maxCharacters: 2200,
    },
    [enums_1.Platform.LINKEDIN]: {
        platform: enums_1.Platform.LINKEDIN,
        imageDimensions: [
            { width: 1200, height: 627, format: 'landscape' },
            { width: 1080, height: 1080, format: 'square' },
        ],
        videoDimensions: [
            { width: 1920, height: 1080, format: 'landscape' },
        ],
        supportedMediaTypes: ['IMAGE', 'VIDEO', 'TEXT'],
        maxVideoDuration: 10 * 60,
        maxCharacters: 3000,
    },
    [enums_1.Platform.WHATSAPP]: {
        platform: enums_1.Platform.WHATSAPP,
        imageDimensions: [
            { width: 800, height: 800, format: 'square' },
        ],
        videoDimensions: [
            { width: 1280, height: 720, format: 'landscape' },
        ],
        supportedMediaTypes: ['IMAGE', 'VIDEO', 'TEXT'],
        maxVideoDuration: 30,
        maxCharacters: 65536,
    },
    [enums_1.Platform.YOUTUBE]: {
        platform: enums_1.Platform.YOUTUBE,
        imageDimensions: [
            { width: 1280, height: 720, format: 'thumbnail' },
        ],
        videoDimensions: [
            { width: 1920, height: 1080, format: 'landscape' },
            { width: 2560, height: 1440, format: 'landscape-2k' },
            { width: 3840, height: 2160, format: 'landscape-4k' },
        ],
        supportedMediaTypes: ['VIDEO'],
        maxVideoDuration: 12 * 60 * 60,
        maxCharacters: 5000,
    },
};
//# sourceMappingURL=platform-specs.js.map