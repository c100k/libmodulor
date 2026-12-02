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
import { APP_NAME_PLACEHOLDER } from '../../../../convention.js';
import { TBoolean, TString } from '../../../../dt/index.js';
import { EverybodyUCPolicy, UCOutputBuilder, } from '../../../../uc/index.js';
import { AppSrcEditor } from '../lib/AppSrcEditor.js';
import { AppInputFieldsDef } from '../lib/io.js';
import { fieldsSpec, lifecycleOf, UCDescriber } from '../lib/UCDescriber.js';
import { Manifest } from '../manifest.js';
let ListUCsClientMain = class ListUCsClientMain {
    appSrcEditor;
    cryptoManager;
    ucDescriber;
    constructor(appSrcEditor, cryptoManager, ucDescriber) {
        this.appSrcEditor = appSrcEditor;
        this.cryptoManager = cryptoManager;
        this.ucDescriber = ucDescriber;
    }
    async exec({ uc, }) {
        const appsPath = uc.reqVal0('appsPath');
        const appName = uc.reqVal0('appName');
        const paths = this.appSrcEditor.paths(appsPath, appName);
        await this.appSrcEditor.assertAppExists(paths);
        const descriptions = await this.ucDescriber.exec(paths, await this.appSrcEditor.ucNamesFromFiles(paths));
        const builder = new UCOutputBuilder();
        for (const d of descriptions) {
            builder.add({
                action: d.metadata?.action ?? '',
                clientPolicy: d.clientPolicy ?? '',
                icon: d.metadata?.icon ?? '',
                id: this.cryptoManager.randomUUID(),
                input: fieldsSpec(d.input),
                lifecycle: lifecycleOf(d),
                name: d.name,
                output: fieldsSpec(d.output),
                sensitive: d.metadata?.sensitive ?? false,
                serverPolicy: d.serverPolicy,
            });
        }
        return builder.get();
    }
};
ListUCsClientMain = __decorate([
    injectable(),
    __param(0, inject(AppSrcEditor)),
    __param(1, inject('CryptoManager')),
    __param(2, inject(UCDescriber)),
    __metadata("design:paramtypes", [AppSrcEditor, Object, UCDescriber])
], ListUCsClientMain);
export const ListUCsUCD = {
    ext: {
        cmd: {
            mountAt: 'ListUCs',
        },
    },
    io: {
        i: {
            fields: {
                ...AppInputFieldsDef,
                appName: {
                    type: new TString().setExamples([APP_NAME_PLACEHOLDER]),
                },
            },
        },
        o: {
            parts: {
                _0: {
                    fields: {
                        action: {
                            type: new TString(),
                        },
                        clientPolicy: {
                            type: new TString(),
                        },
                        icon: {
                            type: new TString(),
                        },
                        input: {
                            type: new TString(),
                        },
                        lifecycle: {
                            type: new TString(),
                        },
                        name: {
                            type: new TString(),
                        },
                        output: {
                            type: new TString(),
                        },
                        sensitive: {
                            type: new TBoolean(),
                        },
                        serverPolicy: {
                            cardinality: {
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
            main: ListUCsClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.ListUCs,
};
