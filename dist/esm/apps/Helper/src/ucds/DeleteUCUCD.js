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
import { APP_NAME_PLACEHOLDER, UC_NAME_PLACEHOLDER, } from '../../../../convention.js';
import { TString } from '../../../../dt/index.js';
import { IllegalArgumentError } from '../../../../error/index.js';
import { EverybodyUCPolicy, } from '../../../../uc/index.js';
import { AppSrcEditor } from '../lib/AppSrcEditor.js';
import { ucOwnFileNames, ucRefPattern } from '../lib/funcs.js';
import { AppInputFieldsDef } from '../lib/io.js';
import { Manifest } from '../manifest.js';
let DeleteUCClientMain = class DeleteUCClientMain {
    appSrcEditor;
    fsManager;
    logger;
    constructor(appSrcEditor, fsManager, logger) {
        this.appSrcEditor = appSrcEditor;
        this.fsManager = fsManager;
        this.logger = logger;
    }
    async exec({ uc }) {
        const appsPath = uc.reqVal0('appsPath');
        const appName = uc.reqVal0('appName');
        const ucName = uc.reqVal0('ucName');
        const paths = this.appSrcEditor.paths(appsPath, appName);
        await this.appSrcEditor.assertAppExists(paths);
        let deleted = 0;
        for await (const fileName of ucOwnFileNames(ucName)) {
            const filePath = this.fsManager.path(paths.ucds, fileName);
            if (await this.fsManager.exists(filePath)) {
                this.logger.info('Deleting file : %s', filePath);
                await this.fsManager.rm(filePath);
                deleted += 1;
            }
        }
        const unregistered = await this.appSrcEditor.unregisterUC(paths, ucName);
        if (unregistered) {
            this.logger.info('Manifest updated');
        }
        if (deleted === 0 && !unregistered) {
            throw new IllegalArgumentError('err_unknown_uc');
        }
        const count = await this.appSrcEditor.updateUCI18nKeys(paths, ucName, null);
        if (count > 0) {
            this.logger.info('%s i18n key(s) removed', count);
        }
        for await (const filePath of await this.appSrcEditor.tsFiles(paths)) {
            const src = await this.fsManager.cat(filePath);
            if (ucRefPattern(ucName).test(src)) {
                this.logger.warn('%s still references %s : update it manually', filePath, ucName);
            }
        }
        this.logger.info('Use case deleted successfully ! Run TestApp with --updateSnapshots to refresh the snapshots and docs');
    }
};
DeleteUCClientMain = __decorate([
    injectable(),
    __param(0, inject(AppSrcEditor)),
    __param(1, inject('FSManager')),
    __param(2, inject('Logger')),
    __metadata("design:paramtypes", [AppSrcEditor, Object, Object])
], DeleteUCClientMain);
export const DeleteUCUCD = {
    ext: {
        cmd: {
            mountAt: 'DeleteUC',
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
            main: DeleteUCClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.DeleteUC,
};
