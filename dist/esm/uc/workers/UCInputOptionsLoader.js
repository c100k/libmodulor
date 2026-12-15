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
import { ForbiddenError, IllegalArgumentError, NotFoundError, } from '../../error/index.js';
import { UC } from '../UC.js';
export function ucifDependenciesValues(
// biome-ignore lint/suspicious/noExplicitAny: can be any use case
uc, f) {
    const keys = uc.def.io.i?.dependencies?.[f.key] ?? [];
    return Object.fromEntries(keys.map((k) => [k, uc.inputField(k).getValue()]));
}
let UCInputOptionsLoader = class UCInputOptionsLoader {
    ucManagerFactory;
    constructor(ucManagerFactory) {
        this.ucManagerFactory = ucManagerFactory;
    }
    async exec({ f, lifecycle, uc, }) {
        const { type } = f.def;
        const fromUC = type.getOptionsFromUC();
        if (!fromUC) {
            return type.getOptions();
        }
        if (!uc) {
            throw new Error(`${f.key} : the use case is required to load its options from ${fromUC.ucd.metadata.name}`);
        }
        const source = new UC(fromUC.app ?? uc.appManifest, fromUC.ucd, uc.auth);
        source.fill(ucifDependenciesValues(uc, f));
        const output = await this.execute(source, lifecycle);
        return (output?.parts._0.items ?? []).map(fromUC.map);
    }
    async check({ f, lifecycle, uc, values, }) {
        const { type } = f.def;
        const checkUC = type.getOptionsCheckUC();
        const fromUC = type.getOptionsFromUC();
        if (!checkUC || !fromUC) {
            return null;
        }
        if (!uc) {
            throw new Error(`${f.key} : the use case is required to check its values with ${checkUC.ucd.metadata.name}`);
        }
        const options = [];
        for (const value of values) {
            const source = new UC(checkUC.app ?? uc.appManifest, checkUC.ucd, uc.auth);
            source.fill({ id: value });
            try {
                const output = await this.execute(source, lifecycle);
                const option = (output?.parts._0.items ?? [])
                    .map(fromUC.map)
                    .find((o) => o.value === value);
                if (option) {
                    options.push(option);
                }
            }
            catch (err) {
                if (err instanceof ForbiddenError ||
                    err instanceof IllegalArgumentError ||
                    err instanceof NotFoundError) {
                    continue;
                }
                throw err;
            }
        }
        return options;
    }
    async execute(
    // biome-ignore lint/suspicious/noExplicitAny: can be any use case
    source, lifecycle) {
        const ucManager = await this.ucManagerFactory();
        return lifecycle === 'server'
            ? await ucManager.execServer(source)
            : (await ucManager.execClient(source)).output();
    }
};
UCInputOptionsLoader = __decorate([
    injectable(),
    __param(0, inject('Factory<UCManager>')),
    __metadata("design:paramtypes", [Function])
], UCInputOptionsLoader);
export { UCInputOptionsLoader };
