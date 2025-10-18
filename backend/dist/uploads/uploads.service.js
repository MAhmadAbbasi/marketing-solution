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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadsService = void 0;
const common_1 = require("@nestjs/common");
const fs_1 = require("fs");
const path_1 = require("path");
const storage_service_1 = require("../common/storage.service");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let UploadsService = class UploadsService {
    storageService;
    configService;
    localUploadsPath;
    constructor(storageService, configService) {
        this.storageService = storageService;
        this.configService = configService;
        this.localUploadsPath = this.configService.get('storage.local.path', './uploads');
    }
    async fileExists(fileUrl) {
        try {
            const provider = this.storageService.provider;
            if (provider === storage_service_1.StorageProvider.LOCAL) {
                const localFilePath = (0, path_1.join)(this.localUploadsPath, fileUrl.split('/').pop() || '');
                return (0, fs_1.existsSync)(localFilePath);
            }
            else {
                try {
                    await axios_1.default.head(fileUrl);
                    return true;
                }
                catch (error) {
                    return false;
                }
            }
        }
        catch (error) {
            return false;
        }
    }
};
exports.UploadsService = UploadsService;
exports.UploadsService = UploadsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [storage_service_1.StorageService,
        config_1.ConfigService])
], UploadsService);
//# sourceMappingURL=uploads.service.js.map