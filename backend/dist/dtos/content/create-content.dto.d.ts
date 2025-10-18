import { MediaType } from '../../interfaces/enums';
export declare class CreateContentDto {
    title: string;
    description?: string;
    mediaUrls: string[];
    mediaType: MediaType;
    hashtags?: string[];
    metadata?: Record<string, any>;
}
