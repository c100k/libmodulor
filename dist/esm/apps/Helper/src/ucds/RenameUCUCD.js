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
import { UC_NAME_REGEX } from '../lib/consts.js';
import { ucNamePattern, ucOwnFileNames, ucRefPattern } from '../lib/funcs.js';
import { AppInputFieldsDef } from '../lib/io.js';
import { Manifest } from '../manifest.js';
let RenameUCClientMain = class RenameUCClientMain {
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
        const from = uc.reqVal0('ucName');
        const to = uc.reqVal0('newUCName');
        const paths = this.appSrcEditor.paths(appsPath, appName);
        await this.appSrcEditor.assertAppExists(paths);
        await this.appSrcEditor.assertUCExists(paths, from);
        if (!UC_NAME_REGEX.test(to)) {
            throw new IllegalArgumentError('err_invalid_uc_name');
        }
        if (from === to) {
            throw new IllegalArgumentError('err_same_uc_name');
        }
        if (await this.fsManager.exists(this.appSrcEditor.ucdFilePath(paths, to))) {
            throw new IllegalArgumentError('err_existing_uc');
        }
        const ownFileNames = ucOwnFileNames(from);
        const ownFilePaths = ownFileNames.map((n) => this.fsManager.path(paths.ucds, n));
        for await (const filePath of await this.appSrcEditor.tsFiles(paths)) {
            const isOwnFile = ownFilePaths.includes(filePath);
            const src = await this.fsManager.cat(filePath);
            let updated = src.replace(ucRefPattern(from), to);
            if (isOwnFile) {
                updated = updated.replace(ucNamePattern(from), to);
            }
            if (updated !== src) {
                this.logger.info('Updating references in %s', filePath);
                await this.fsManager.touch(filePath, updated);
            }
        }
        for await (const fileName of ownFileNames) {
            const src = this.fsManager.path(paths.ucds, fileName);
            if (!(await this.fsManager.exists(src))) {
                continue;
            }
            const dest = this.fsManager.path(paths.ucds, `${to}${fileName.slice(from.length)}`);
            this.logger.info('Renaming %s => %s', src, dest);
            await this.appSrcEditor.mv(src, dest);
        }
        if (await this.appSrcEditor.renameUCInManifest(paths, from, to)) {
            this.logger.info('Manifest updated');
        }
        else {
            this.logger.warn('%s was not registered in the manifest', from);
        }
        const count = await this.appSrcEditor.updateUCI18nKeys(paths, from, to);
        if (count > 0) {
            this.logger.info('%s i18n key(s) renamed', count);
        }
        this.logger.info('Use case renamed successfully ! Run TestApp with --updateSnapshots to refresh the snapshots and docs');
    }
};
RenameUCClientMain = __decorate([
    injectable(),
    __param(0, inject(AppSrcEditor)),
    __param(1, inject('FSManager')),
    __param(2, inject('Logger')),
    __metadata("design:paramtypes", [AppSrcEditor, Object, Object])
], RenameUCClientMain);
export const RenameUCUCD = {
    ext: {
        cmd: {
            mountAt: 'RenameUC',
        },
    },
    io: {
        i: {
            fields: {
                ...AppInputFieldsDef,
                appName: {
                    type: new TString().setExamples([APP_NAME_PLACEHOLDER]),
                },
                newUCName: {
                    type: new TString().setExamples(['CreateY']),
                },
                ucName: {
                    type: new TString().setExamples([UC_NAME_PLACEHOLDER]),
                },
            },
        },
    },
    lifecycle: {
        client: {
            main: RenameUCClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.RenameUC,
};
