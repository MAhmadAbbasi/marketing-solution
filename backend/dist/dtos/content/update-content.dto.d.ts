import { MediaType } from '../../interfaces/enums';
export declare class UpdateContentDto {
    title?: string;
    description?: string;
    mediaUrls?: string[];
    mediaType?: MediaType;
    hashtags?: string[];
    metadata?: Record<string, any>;
}
