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
import { APP_I18N_NAME, APP_MANIFEST_NAME, APP_NAME_PLACEHOLDER, } from '../../../../convention.js';
import { TString } from '../../../../dt/index.js';
import { IllegalArgumentError } from '../../../../error/index.js';
import { I18N_DEFAULT_LANG } from '../../../../i18n/index.js';
import { EverybodyUCPolicy, } from '../../../../uc/index.js';
import { humanize } from '../../../../utils/index.js';
import { AppSrcEditor } from '../lib/AppSrcEditor.js';
import { LANGUAGE_CODES_EXAMPLES } from '../lib/consts.js';
import { ucI18nKeyPrefix } from '../lib/funcs.js';
import { AppInputFieldsDef } from '../lib/io.js';
import { UCDescriber } from '../lib/UCDescriber.js';
import { Manifest } from '../manifest.js';
let AddLanguageClientMain = class AddLanguageClientMain {
    appSrcEditor;
    fsManager;
    logger;
    srcCodeEditor;
    ucDescriber;
    constructor(appSrcEditor, fsManager, logger, srcCodeEditor, ucDescriber) {
        this.appSrcEditor = appSrcEditor;
        this.fsManager = fsManager;
        this.logger = logger;
        this.srcCodeEditor = srcCodeEditor;
        this.ucDescriber = ucDescriber;
    }
    async exec({ uc }) {
        const appsPath = uc.reqVal0('appsPath');
        const appName = uc.reqVal0('appName');
        const lang = uc.reqVal0('lang');
        const paths = this.appSrcEditor.paths(appsPath, appName);
        await this.appSrcEditor.assertAppExists(paths);
        const manifestSrc = await this.fsManager.cat(paths.manifest);
        const languageCodes = (await this.srcCodeEditor.stringArray(manifestSrc, APP_MANIFEST_NAME, ['languageCodes'])) ?? [];
        if (languageCodes.includes(lang)) {
            throw new IllegalArgumentError('err_existing_lang');
        }
        const i18nSrc = await this.fsManager.cat(paths.i18n);
        const entries = await this.entries(paths, i18nSrc);
        await this.fsManager.touch(paths.manifest, await this.srcCodeEditor.insertStringArrayItem(manifestSrc, APP_MANIFEST_NAME, ['languageCodes'], lang));
        await this.fsManager.touch(paths.i18n, await this.srcCodeEditor.insertObjectProp(i18nSrc, APP_I18N_NAME, [], lang, entries));
        this.logger.info("Language '%s' added with %s key(s) prefilled from '%s' : translate them with SetI18n", lang, entries.length, I18N_DEFAULT_LANG);
    }
    async entries(paths, i18nSrc) {
        const descriptions = await this.ucDescriber.exec(paths, await this.appSrcEditor.ucNamesFromFiles(paths));
        const keys = new Map();
        for (const d of descriptions) {
            keys.set(`${ucI18nKeyPrefix(d.name)}label`, humanize(d.name));
            for (const [prefix, fields] of [
                ['ucif', d.input],
                ['ucof', d.output],
                ['ucof', d.output1],
            ]) {
                for (const { name } of fields) {
                    if (name) {
                        keys.set(`${prefix}_${name}_label`, humanize(name));
                    }
                }
            }
        }
        const entries = [];
        for await (const [key, fallback] of keys) {
            const existing = await this.srcCodeEditor.stringValue(i18nSrc, APP_I18N_NAME, [I18N_DEFAULT_LANG, key]);
            entries.push([key, existing ?? fallback]);
        }
        return entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    }
};
AddLanguageClientMain = __decorate([
    injectable(),
    __param(0, inject(AppSrcEditor)),
    __param(1, inject('FSManager')),
    __param(2, inject('Logger')),
    __param(3, inject('SrcCodeEditor')),
    __param(4, inject(UCDescriber)),
    __metadata("design:paramtypes", [AppSrcEditor, Object, Object, Object, UCDescriber])
], AddLanguageClientMain);
export const AddLanguageUCD = {
    ext: {
        cmd: {
            mountAt: 'AddLanguage',
        },
    },
    io: {
        i: {
            fields: {
                ...AppInputFieldsDef,
                appName: {
                    type: new TString().setExamples([APP_NAME_PLACEHOLDER]),
                },
                lang: {
                    type: new TString().setExamples(LANGUAGE_CODES_EXAMPLES),
                },
            },
        },
    },
    lifecycle: {
        client: {
            main: AddLanguageClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.AddLanguage,
};
