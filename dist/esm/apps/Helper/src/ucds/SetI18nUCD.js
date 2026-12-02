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
import { APP_I18N_NAME, APP_NAME_PLACEHOLDER } from '../../../../convention.js';
import { TString } from '../../../../dt/index.js';
import { IllegalArgumentError } from '../../../../error/index.js';
import { EverybodyUCPolicy, } from '../../../../uc/index.js';
import { AppSrcEditor } from '../lib/AppSrcEditor.js';
import { LANGUAGE_CODES_EXAMPLES } from '../lib/consts.js';
import { AppInputFieldsDef } from '../lib/io.js';
import { Manifest } from '../manifest.js';
let SetI18nClientMain = class SetI18nClientMain {
    appSrcEditor;
    fsManager;
    logger;
    srcCodeEditor;
    constructor(appSrcEditor, fsManager, logger, srcCodeEditor) {
        this.appSrcEditor = appSrcEditor;
        this.fsManager = fsManager;
        this.logger = logger;
        this.srcCodeEditor = srcCodeEditor;
    }
    async exec({ uc }) {
        const appsPath = uc.reqVal0('appsPath');
        const appName = uc.reqVal0('appName');
        const key = uc.reqVal0('key');
        const lang = uc.reqVal0('lang');
        const value = uc.reqVal0('value');
        const paths = this.appSrcEditor.paths(appsPath, appName);
        await this.appSrcEditor.assertAppExists(paths);
        const src = await this.fsManager.cat(paths.i18n);
        const langs = (await this.srcCodeEditor.objectKeys(src, APP_I18N_NAME, [])) ?? [];
        if (!langs.includes(lang)) {
            throw new IllegalArgumentError('err_unknown_lang');
        }
        await this.fsManager.touch(paths.i18n, await this.srcCodeEditor.upsertStringProp(src, APP_I18N_NAME, [lang], key, value));
        this.logger.info('%s.%s set', lang, key);
    }
};
SetI18nClientMain = __decorate([
    injectable(),
    __param(0, inject(AppSrcEditor)),
    __param(1, inject('FSManager')),
    __param(2, inject('Logger')),
    __param(3, inject('SrcCodeEditor')),
    __metadata("design:paramtypes", [AppSrcEditor, Object, Object, Object])
], SetI18nClientMain);
export const SetI18nUCD = {
    ext: {
        cmd: {
            mountAt: 'SetI18n',
        },
    },
    io: {
        i: {
            fields: {
                ...AppInputFieldsDef,
                appName: {
                    type: new TString().setExamples([APP_NAME_PLACEHOLDER]),
                },
                key: {
                    type: new TString().setExamples(['uc_CreateX_label']),
                },
                lang: {
                    type: new TString().setExamples(LANGUAGE_CODES_EXAMPLES),
                },
                value: {
                    type: new TString().setExamples(['Create an X']),
                },
            },
        },
    },
    lifecycle: {
        client: {
            main: SetI18nClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.SetI18n,
};
