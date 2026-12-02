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
import { APP_MANIFEST_NAME } from '../../../../convention.js';
import { TString } from '../../../../dt/index.js';
import { EverybodyUCPolicy, UCOutputBuilder, } from '../../../../uc/index.js';
import { AppSrcEditor } from '../lib/AppSrcEditor.js';
import { AppInputFieldsDef } from '../lib/io.js';
import { Manifest } from '../manifest.js';
let ListAppsClientMain = class ListAppsClientMain {
    appSrcEditor;
    cryptoManager;
    fsManager;
    srcCodeEditor;
    constructor(appSrcEditor, cryptoManager, fsManager, srcCodeEditor) {
        this.appSrcEditor = appSrcEditor;
        this.cryptoManager = cryptoManager;
        this.fsManager = fsManager;
        this.srcCodeEditor = srcCodeEditor;
    }
    async exec({ uc, }) {
        const appsPath = uc.reqVal0('appsPath');
        const builder = new UCOutputBuilder();
        for await (const name of await this.appSrcEditor.appNames(appsPath)) {
            const paths = this.appSrcEditor.paths(appsPath, name);
            const src = await this.fsManager.cat(paths.manifest);
            builder.add({
                id: this.cryptoManager.randomUUID(),
                languageCodes: (await this.srcCodeEditor.stringArray(src, APP_MANIFEST_NAME, ['languageCodes'])) ?? [],
                name,
                ucs: (await this.srcCodeEditor.objectKeys(src, APP_MANIFEST_NAME, ['ucReg'])) ?? [],
            });
        }
        return builder.get();
    }
};
ListAppsClientMain = __decorate([
    injectable(),
    __param(0, inject(AppSrcEditor)),
    __param(1, inject('CryptoManager')),
    __param(2, inject('FSManager')),
    __param(3, inject('SrcCodeEditor')),
    __metadata("design:paramtypes", [AppSrcEditor, Object, Object, Object])
], ListAppsClientMain);
export const ListAppsUCD = {
    ext: {
        cmd: {
            mountAt: 'ListApps',
        },
    },
    io: {
        i: {
            fields: {
                ...AppInputFieldsDef,
            },
        },
        o: {
            parts: {
                _0: {
                    fields: {
                        languageCodes: {
                            cardinality: {
                                max: Number.MAX_SAFE_INTEGER,
                                min: 0,
                            },
                            type: new TString(),
                        },
                        name: {
                            type: new TString(),
                        },
                        ucs: {
                            cardinality: {
                                max: Number.MAX_SAFE_INTEGER,
                                min: 0,
                            },
                            type: new TString(),
                        },
                    },
                },
            },
        },
    },
    lifecycle: {
        client: {
            main: ListAppsClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.ListApps,
};
