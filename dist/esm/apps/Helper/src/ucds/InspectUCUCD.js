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
import { TEmbeddedObject, TObjectShapeValidationStrategy, TString, } from '../../../../dt/index.js';
import { IllegalArgumentError } from '../../../../error/index.js';
import { EverybodyUCPolicy, UCOutputBuilder, } from '../../../../uc/index.js';
import { AppSrcEditor } from '../lib/AppSrcEditor.js';
import { AppInputFieldsDef } from '../lib/io.js';
import { lifecycleOf, UCDescriber } from '../lib/UCDescriber.js';
import { Manifest } from '../manifest.js';
let InspectUCClientMain = class InspectUCClientMain {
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
        const ucName = uc.reqVal0('ucName');
        const paths = this.appSrcEditor.paths(appsPath, appName);
        await this.appSrcEditor.assertAppExists(paths);
        await this.appSrcEditor.assertUCExists(paths, ucName);
        const [d] = await this.ucDescriber.exec(paths, [ucName]);
        if (!d) {
            throw new IllegalArgumentError('err_unknown_uc');
        }
        return new UCOutputBuilder()
            .add({
            clientPolicy: d.clientPolicy ?? '',
            clientSteps: d.clientSteps,
            filePath: d.filePath,
            id: this.cryptoManager.randomUUID(),
            input: d.input,
            lifecycle: lifecycleOf(d),
            metadata: d.metadata ?? {},
            name: d.name,
            output: d.output,
            output1: d.output1,
            serverPolicy: d.serverPolicy,
            serverSteps: d.serverSteps,
        })
            .get();
    }
};
InspectUCClientMain = __decorate([
    injectable(),
    __param(0, inject(AppSrcEditor)),
    __param(1, inject('CryptoManager')),
    __param(2, inject(UCDescriber)),
    __metadata("design:paramtypes", [AppSrcEditor, Object, UCDescriber])
], InspectUCClientMain);
export const InspectUCUCD = {
    ext: {
        cmd: {
            mountAt: 'InspectUC',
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
        o: {
            parts: {
                _0: {
                    fields: {
                        clientPolicy: {
                            type: new TString(),
                        },
                        clientSteps: {
                            cardinality: {
                                max: Number.MAX_SAFE_INTEGER,
                                min: 0,
                            },
                            type: new TString(),
                        },
                        filePath: {
                            type: new TString(),
                        },
                        input: {
                            cardinality: {
                                max: Number.MAX_SAFE_INTEGER,
                                min: 0,
                            },
                            type: new TEmbeddedObject({
                                shapeValidationStrategy: TObjectShapeValidationStrategy.NONE,
                            }),
                        },
                        lifecycle: {
                            type: new TString(),
                        },
                        metadata: {
                            type: new TEmbeddedObject({
                                shapeValidationStrategy: TObjectShapeValidationStrategy.NONE,
                            }),
                        },
                        name: {
                            type: new TString(),
                        },
                        output: {
                            cardinality: {
                                max: Number.MAX_SAFE_INTEGER,
                                min: 0,
                            },
                            type: new TEmbeddedObject({
                                shapeValidationStrategy: TObjectShapeValidationStrategy.NONE,
                            }),
                        },
                        output1: {
                            cardinality: {
                                max: Number.MAX_SAFE_INTEGER,
                                min: 0,
                            },
                            type: new TEmbeddedObject({
                                shapeValidationStrategy: TObjectShapeValidationStrategy.NONE,
                            }),
                        },
                        serverPolicy: {
                            cardinality: {
                                min: 0,
                            },
                            type: new TString(),
                        },
                        serverSteps: {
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
            main: InspectUCClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.InspectUC,
};
