import { Platform } from '../interfaces/enums';
import { IMediaDimensions, IPlatformSpecification } from '../interfaces/common.interface';

/**
 * Platform media specifications including dimensions and constraints
 * for content adaptation
 */
export const PLATFORM_SPECIFICATIONS: Record<Platform, IPlatformSpecification> = {
  [Platform.INSTAGRAM]: {
    platform: Platform.INSTAGRAM,
    imageDimensions: [
      { width: 1080, height: 1080, format: 'square' },      // Square
      { width: 1080, height: 1350, format: 'portrait' },     // Portrait
      { width: 1080, height: 566, format: 'landscape' },     // Landscape
      { width: 1080, height: 1920, format: 'story' },        // Story
    ],
    videoDimensions: [
      { width: 1080, height: 1080, format: 'square' },       // Square video
      { width: 1080, height: 1920, format: 'reels' },        // Reels
      { width: 1080, height: 1920, format: 'story' },        // Story video
    ],
    supportedMediaTypes: ['IMAGE', 'VIDEO', 'CAROUSEL'],
    maxVideoDuration: 60, // 60 seconds for feed, 90 for IGTV
    maxCharacters: 2200,  // Caption character limit
  },
  
  [Platform.FACEBOOK]: {
    platform: Platform.FACEBOOK,
    imageDimensions: [
      { width: 1200, height: 630, format: 'link' },          // Link preview
      { width: 1080, height: 1080, format: 'square' },       // Square
      { width: 1200, height: 628, format: 'landscape' },     // Landscape
    ],
    videoDimensions: [
      { width: 1280, height: 720, format: 'landscape' },     // 16:9 landscape
      { width: 1080, height: 1080, format: 'square' },       // Square video
      { width: 1080, height: 1920, format: 'vertical' },     // Vertical video
    ],
    supportedMediaTypes: ['IMAGE', 'VIDEO', 'CAROUSEL', 'TEXT'],
    maxVideoDuration: 240 * 60, // 240 minutes
    maxCharacters: 63206, // Very high limit
  },
  
  [Platform.TIKTOK]: {
    platform: Platform.TIKTOK,
    imageDimensions: [
      { width: 1080, height: 1920, format: 'vertical' },     // Standard vertical
    ],
    videoDimensions: [
      { width: 1080, height: 1920, format: 'vertical' },     // 9:16 vertical
    ],
    supportedMediaTypes: ['VIDEO'],
    maxVideoDuration: 180, // 3 minutes (or 10min for some accounts)
    maxCharacters: 2200,   // Caption character limit
  },
  
  [Platform.LINKEDIN]: {
    platform: Platform.LINKEDIN,
    imageDimensions: [
      { width: 1200, height: 627, format: 'landscape' },     // Standard landscape
      { width: 1080, height: 1080, format: 'square' },       // Square
    ],
    videoDimensions: [
      { width: 1920, height: 1080, format: 'landscape' },    // 16:9 landscape
    ],
    supportedMediaTypes: ['IMAGE', 'VIDEO', 'TEXT'],
    maxVideoDuration: 10 * 60, // 10 minutes
    maxCharacters: 3000, // Post character limit
  },
  
  [Platform.WHATSAPP]: {
    platform: Platform.WHATSAPP,
    imageDimensions: [
      { width: 800, height: 800, format: 'square' },         // Standard
    ],
    videoDimensions: [
      { width: 1280, height: 720, format: 'landscape' },     // Standard video
    ],
    supportedMediaTypes: ['IMAGE', 'VIDEO', 'TEXT'],
    maxVideoDuration: 30, // 30 seconds for status
    maxCharacters: 65536, // Very high limit
  },
  
  [Platform.YOUTUBE]: {
    platform: Platform.YOUTUBE,
    imageDimensions: [
      { width: 1280, height: 720, format: 'thumbnail' },     // Thumbnail
    ],
    videoDimensions: [
      { width: 1920, height: 1080, format: 'landscape' },    // 1080p
      { width: 2560, height: 1440, format: 'landscape-2k' }, // 1440p
      { width: 3840, height: 2160, format: 'landscape-4k' }, // 4K
    ],
    supportedMediaTypes: ['VIDEO'],
    maxVideoDuration: 12 * 60 * 60, // 12 hours
    maxCharacters: 5000, // Description character limit
  },
};