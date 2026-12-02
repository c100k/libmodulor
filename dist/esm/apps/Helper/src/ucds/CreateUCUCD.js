var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { inject, injectable } from 'inversify';
import { APP_NAME_PLACEHOLDER, APP_SRC_DIR_NAME, APP_SRC_UCDS_DIR_NAME, UC_NAME_PLACEHOLDER, } from '../../../../convention.js';
import { TString } from '../../../../dt/index.js';
import { IllegalArgumentError } from '../../../../error/index.js';
import { EverybodyUCPolicy, } from '../../../../uc/index.js';
import { AppSrcEditor } from '../lib/AppSrcEditor.js';
import { UC_NAME_REGEX } from '../lib/consts.js';
import { defaultUCMetadata, successMessage } from '../lib/funcs.js';
import { AppInputFieldsDef } from '../lib/io.js';
import { files } from '../lib/layers/uc.js';
import { SrcFilesGenerator } from '../lib/SrcFilesGenerator.js';
import { Manifest } from '../manifest.js';
let CreateUCClientMain = class CreateUCClientMain {
    appSrcEditor;
    fsManager;
    logger;
    srcFilesGenerator;
    rootPath;
    constructor(appSrcEditor, fsManager, logger, srcFilesGenerator) {
        this.appSrcEditor = appSrcEditor;
        this.fsManager = fsManager;
        this.logger = logger;
        this.srcFilesGenerator = srcFilesGenerator;
    }
    async exec({ uc }) {
        const appsPath = uc.reqVal0('appsPath');
        const appName = uc.reqVal0('appName');
        const ucName = uc.reqVal0('ucName');
        if (!UC_NAME_REGEX.test(ucName)) {
            throw new IllegalArgumentError('err_invalid_uc_name');
        }
        this.rootPath = this.fsManager.path(appsPath, appName, APP_SRC_DIR_NAME, APP_SRC_UCDS_DIR_NAME);
        // TODO : Rollback the whole thing in case of failure
        await this.createRootDir();
        await this.srcFilesGenerator.exec({
            files: files(ucName),
            rootPath: this.rootPath,
        });
        this.logger.info(successMessage('Use case'));
        await this.register(appsPath, appName, ucName);
    }
    async register(appsPath, appName, ucName) {
        const paths = this.appSrcEditor.paths(appsPath, appName);
        if (!(await this.fsManager.exists(paths.manifest))) {
            this.logger.warn('No manifest found in %s : register the use case manually', paths.root);
            return;
        }
        const metadata = defaultUCMetadata(ucName);
        if (await this.appSrcEditor.registerUC(paths, metadata)) {
            this.logger.info('Use case registered in the App Manifest (action: %s, icon: %s)', metadata.action, metadata.icon);
        }
    }
    async createRootDir() {
        this.logger.info('Creating root dir : %s', this.rootPath);
        if (await this.fsManager.exists(this.rootPath)) {
            return;
        }
        await this.fsManager.mkdir(this.rootPath, { recursive: true });
    }
};
CreateUCClientMain = __decorate([
    injectable(),
    __param(0, inject(AppSrcEditor)),
    __param(1, inject('FSManager')),
    __param(2, inject('Logger')),
    __param(3, inject(SrcFilesGenerator)),
    __metadata("design:paramtypes", [AppSrcEditor, Object, Object, SrcFilesGenerator])
], CreateUCClientMain);
export const CreateUCUCD = {
    ext: {
        cmd: {
            mountAt: 'CreateUC',
        },
    },
    io: {
        i: {
            fields: {
                ...AppInputFieldsDef,
                appName: {
                    type: new TString().setExamples([APP_NAME_PLACEHOLDER]),
                },
                ucName: {
                    type: new TString().setExamples([UC_NAME_PLACEHOLDER]),
                },
            },
        },
    },
    lifecycle: {
        client: {
            main: CreateUCClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.CreateUC,
};
