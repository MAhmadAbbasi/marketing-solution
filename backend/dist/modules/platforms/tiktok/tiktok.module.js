"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TikTokModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const tiktok_connector_1 = require("./tiktok.connector");
let TikTokModule = class TikTokModule {
};
exports.TikTokModule = TikTokModule;
exports.TikTokModule = TikTokModule = __decorate([
    (0, common_1.Module)({
        imports: [config_1.ConfigModule],
        providers: [tiktok_connector_1.TikTokConnector],
        exports: [tiktok_connector_1.TikTokConnector],
    })
], TikTokModule);
//# sourceMappingURL=tiktok.module.js.map