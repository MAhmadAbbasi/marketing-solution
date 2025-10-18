import { Platform } from './enums';
export interface IUser {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface ISocialAccount {
    id: string;
    userId: string;
    platform: Platform;
    accountId: string;
    accountName: string;
    accessToken: string;
    refreshToken?: string;
    tokenExpiry?: Date;
    isActive: boolean;
    lastSyncedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}
export interface ISocialAccountCredentials {
    accessToken: string;
    refreshToken?: string;
    tokenExpiry?: Date;
}
export interface ITokenPayload {
    sub: string;
    email: string;
    role: string;
}
export interface IMediaDimensions {
    width: number;
    height: number;
    format: string;
}
export interface IPlatformSpecification {
    platform: Platform;
    imageDimensions: IMediaDimensions[];
    videoDimensions: IMediaDimensions[];
    supportedMediaTypes: string[];
    maxVideoDuration?: number;
    maxCharacters?: number;
}
