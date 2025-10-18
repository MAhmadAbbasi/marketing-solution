"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlatformsModule = void 0;
const common_1 = require("@nestjs/common");
const meta_module_1 = require("./meta/meta.module");
const tiktok_module_1 = require("./tiktok/tiktok.module");
const linkedin_module_1 = require("./linkedin/linkedin.module");
const platforms_service_1 = require("./platforms.service");
const platforms_controller_1 = require("./platforms.controller");
const prisma_module_1 = require("../../prisma/prisma.module");
const common_module_1 = require("../../common/common.module");
let PlatformsModule = class PlatformsModule {
};
exports.PlatformsModule = PlatformsModule;
exports.PlatformsModule = PlatformsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            meta_module_1.MetaModule,
            tiktok_module_1.TikTokModule,
            linkedin_module_1.LinkedInModule,
            prisma_module_1.PrismaModule,
            common_module_1.CommonModule,
        ],
        controllers: [platforms_controller_1.PlatformsController],
        providers: [platforms_service_1.PlatformsService],
        exports: [
            meta_module_1.MetaModule,
            tiktok_module_1.TikTokModule,
            linkedin_module_1.LinkedInModule,
            platforms_service_1.PlatformsService,
        ],
    })
], PlatformsModule);
//# sourceMappingURL=platforms.module.js.map