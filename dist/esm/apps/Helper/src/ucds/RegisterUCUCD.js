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
import { EverybodyUCPolicy, } from '../../../../uc/index.js';
import { AppSrcEditor } from '../lib/AppSrcEditor.js';
import { defaultUCMetadata } from '../lib/funcs.js';
import { AppInputFieldsDef } from '../lib/io.js';
import { Manifest } from '../manifest.js';
let RegisterUCClientMain = class RegisterUCClientMain {
    appSrcEditor;
    logger;
    constructor(appSrcEditor, logger) {
        this.appSrcEditor = appSrcEditor;
        this.logger = logger;
    }
    async exec({ uc }) {
        const appsPath = uc.reqVal0('appsPath');
        const appName = uc.reqVal0('appName');
        const ucName = uc.rVal0('ucName');
        const paths = this.appSrcEditor.paths(appsPath, appName);
        await this.appSrcEditor.assertAppExists(paths);
        let names;
        if (ucName) {
            await this.appSrcEditor.assertUCExists(paths, ucName);
            names = [ucName];
        }
        else {
            names = await this.appSrcEditor.ucNamesFromFiles(paths);
        }
        let registered = 0;
        for await (const name of names) {
            const metadata = defaultUCMetadata(name);
            if (await this.appSrcEditor.registerUC(paths, metadata)) {
                registered += 1;
                this.logger.info('Registered %s (action: %s, icon: %s)', name, metadata.action, metadata.icon);
            }
        }
        this.logger.info(registered > 0
            ? `${registered} use case(s) registered in ${paths.manifest}`
            : 'Nothing to register');
    }
};
RegisterUCClientMain = __decorate([
    injectable(),
    __param(0, inject(AppSrcEditor)),
    __param(1, inject('Logger')),
    __metadata("design:paramtypes", [AppSrcEditor, Object])
], RegisterUCClientMain);
export const RegisterUCUCD = {
    ext: {
        cmd: {
            mountAt: 'RegisterUC',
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
                    cardinality: {
                        min: 0,
                    },
                    type: new TString().setExamples([UC_NAME_PLACEHOLDER]),
                },
            },
        },
    },
    lifecycle: {
        client: {
            main: RegisterUCClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.RegisterUC,
};
