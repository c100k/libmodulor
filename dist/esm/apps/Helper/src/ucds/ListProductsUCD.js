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
import { PRODUCT_MANIFEST_FILE_NAME, PRODUCT_MANIFEST_NAME, } from '../../../../convention.js';
import { TString } from '../../../../dt/index.js';
import { FSManagerItemInfoType, } from '../../../../std/index.js';
import { EverybodyUCPolicy, UCOutputBuilder, } from '../../../../uc/index.js';
import { ProductInputFieldsDef } from '../lib/io.js';
import { Manifest } from '../manifest.js';
const TARGETS_DIR_NAME = 'targets';
let ListProductsClientMain = class ListProductsClientMain {
    cryptoManager;
    fsManager;
    srcCodeEditor;
    constructor(cryptoManager, fsManager, srcCodeEditor) {
        this.cryptoManager = cryptoManager;
        this.fsManager = fsManager;
        this.srcCodeEditor = srcCodeEditor;
    }
    async exec({ uc, }) {
        const productsPath = uc.reqVal0('productsPath');
        const builder = new UCOutputBuilder();
        for await (const name of await this.dirs(productsPath)) {
            const productPath = this.fsManager.path(productsPath, name);
            const manifestPath = this.fsManager.path(productPath, PRODUCT_MANIFEST_FILE_NAME);
            if (!(await this.fsManager.exists(manifestPath))) {
                continue;
            }
            builder.add({
                apps: (await this.srcCodeEditor.arrayItemNames(await this.fsManager.cat(manifestPath), PRODUCT_MANIFEST_NAME, ['appReg'])) ?? [],
                id: this.cryptoManager.randomUUID(),
                name,
                targets: await this.dirs(this.fsManager.path(productPath, TARGETS_DIR_NAME)),
            });
        }
        return builder.get();
    }
    async dirs(path) {
        if (!(await this.fsManager.exists(path))) {
            return [];
        }
        return (await this.fsManager.ls(path))
            .filter(({ type }) => type === FSManagerItemInfoType.DIR)
            .map(({ path: p }) => p)
            .sort();
    }
};
ListProductsClientMain = __decorate([
    injectable(),
    __param(0, inject('CryptoManager')),
    __param(1, inject('FSManager')),
    __param(2, inject('SrcCodeEditor')),
    __metadata("design:paramtypes", [Object, Object, Object])
], ListProductsClientMain);
export const ListProductsUCD = {
    ext: {
        cmd: {
            mountAt: 'ListProducts',
        },
    },
    io: {
        i: {
            fields: {
                ...ProductInputFieldsDef,
            },
        },
        o: {
            parts: {
                _0: {
                    fields: {
                        apps: {
                            cardinality: {
                                max: Number.MAX_SAFE_INTEGER,
                                min: 0,
                            },
                            type: new TString(),
                        },
                        name: {
                            type: new TString(),
                        },
                        targets: {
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
            main: ListProductsClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.ListProducts,
};
