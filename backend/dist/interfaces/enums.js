"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostStatus = exports.ScheduleStatus = exports.CampaignStatus = exports.MediaType = exports.Platform = exports.Role = void 0;
var Role;
(function (Role) {
    Role["ADMIN"] = "ADMIN";
    Role["MARKETER"] = "MARKETER";
})(Role || (exports.Role = Role = {}));
var Platform;
(function (Platform) {
    Platform["FACEBOOK"] = "FACEBOOK";
    Platform["INSTAGRAM"] = "INSTAGRAM";
    Platform["TIKTOK"] = "TIKTOK";
    Platform["LINKEDIN"] = "LINKEDIN";
    Platform["WHATSAPP"] = "WHATSAPP";
    Platform["YOUTUBE"] = "YOUTUBE";
})(Platform || (exports.Platform = Platform = {}));
var MediaType;
(function (MediaType) {
    MediaType["IMAGE"] = "IMAGE";
    MediaType["VIDEO"] = "VIDEO";
    MediaType["CAROUSEL"] = "CAROUSEL";
    MediaType["TEXT"] = "TEXT";
})(MediaType || (exports.MediaType = MediaType = {}));
var CampaignStatus;
(function (CampaignStatus) {
    CampaignStatus["DRAFT"] = "DRAFT";
    CampaignStatus["ACTIVE"] = "ACTIVE";
    CampaignStatus["PAUSED"] = "PAUSED";
    CampaignStatus["COMPLETED"] = "COMPLETED";
    CampaignStatus["ARCHIVED"] = "ARCHIVED";
})(CampaignStatus || (exports.CampaignStatus = CampaignStatus = {}));
var ScheduleStatus;
(function (ScheduleStatus) {
    ScheduleStatus["PENDING"] = "PENDING";
    ScheduleStatus["PROCESSING"] = "PROCESSING";
    ScheduleStatus["COMPLETED"] = "COMPLETED";
    ScheduleStatus["FAILED"] = "FAILED";
    ScheduleStatus["CANCELLED"] = "CANCELLED";
})(ScheduleStatus || (exports.ScheduleStatus = ScheduleStatus = {}));
var PostStatus;
(function (PostStatus) {
    PostStatus["PENDING"] = "PENDING";
    PostStatus["PUBLISHED"] = "PUBLISHED";
    PostStatus["FAILED"] = "FAILED";
    PostStatus["DELETED"] = "DELETED";
})(PostStatus || (exports.PostStatus = PostStatus = {}));
//# sourceMappingURL=enums.js.map