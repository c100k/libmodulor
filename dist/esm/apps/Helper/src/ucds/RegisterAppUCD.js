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
import { APP_NAME_PLACEHOLDER, PRODUCT_MANIFEST_FILE_NAME, PRODUCT_MANIFEST_NAME, PRODUCT_NAME_PLACEHOLDER, } from '../../../../convention.js';
import { TString } from '../../../../dt/index.js';
import { IllegalArgumentError } from '../../../../error/index.js';
import { EverybodyUCPolicy, } from '../../../../uc/index.js';
import { AppSrcEditor } from '../lib/AppSrcEditor.js';
import { AppInputFieldsDef, ProductInputFieldsDef, } from '../lib/io.js';
import { Manifest } from '../manifest.js';
const APP_REG_PATH = ['appReg'];
let RegisterAppClientMain = class RegisterAppClientMain {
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
        const productsPath = uc.reqVal0('productsPath');
        const productName = uc.reqVal0('productName');
        await this.appSrcEditor.assertAppExists(this.appSrcEditor.paths(appsPath, appName));
        const manifestPath = this.fsManager.path(productsPath, productName, PRODUCT_MANIFEST_FILE_NAME);
        if (!(await this.fsManager.exists(manifestPath))) {
            throw new IllegalArgumentError('err_unknown_product');
        }
        const src = await this.fsManager.cat(manifestPath);
        const names = await this.srcCodeEditor.arrayItemNames(src, PRODUCT_MANIFEST_NAME, APP_REG_PATH);
        if (!names) {
            throw new IllegalArgumentError('err_invalid_manifest');
        }
        if (names.includes(appName)) {
            this.logger.info('App %s is already registered in product %s', appName, productName);
            return;
        }
        await this.fsManager.touch(manifestPath, await this.srcCodeEditor.insertArrayItemByName(src, PRODUCT_MANIFEST_NAME, APP_REG_PATH, appName));
        this.logger.info('App %s registered in product %s (%s)', appName, productName, manifestPath);
        this.logger.info("Don't forget to spread its I18n in the product's i18n (e.g. ...%sI18n.en)", appName);
    }
};
RegisterAppClientMain = __decorate([
    injectable(),
    __param(0, inject(AppSrcEditor)),
    __param(1, inject('FSManager')),
    __param(2, inject('Logger')),
    __param(3, inject('SrcCodeEditor')),
    __metadata("design:paramtypes", [AppSrcEditor, Object, Object, Object])
], RegisterAppClientMain);
export const RegisterAppUCD = {
    ext: {
        cmd: {
            mountAt: 'RegisterApp',
        },
    },
    io: {
        i: {
            fields: {
                ...AppInputFieldsDef,
                ...ProductInputFieldsDef,
                appName: {
                    type: new TString().setExamples([APP_NAME_PLACEHOLDER]),
                },
                productName: {
                    type: new TString().setExamples([PRODUCT_NAME_PLACEHOLDER]),
                },
            },
        },
    },
    lifecycle: {
        client: {
            main: RegisterAppClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.RegisterApp,
};
