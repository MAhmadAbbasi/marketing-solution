import { Platform } from '../../interfaces/enums';
export declare class CreateScheduleDto {
    contentId: string;
    campaignId?: string;
    scheduledTime: Date;
    platforms: Platform[];
}
