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
        const input = ucifDependenciesValues(uc, f);
        const ucManager = await this.ucManagerFactory();
        const source = new UC(uc.appManifest, fromUC.ucd, uc.auth);
        source.fill(input);
        const output = lifecycle === 'server'
            ? await ucManager.execServer(source)
            : (await ucManager.execClient(source)).output();
        return (output?.parts._0.items ?? []).map(fromUC.map);
    }
};
UCInputOptionsLoader = __decorate([
    injectable(),
    __param(0, inject('Factory<UCManager>')),
    __metadata("design:paramtypes", [Function])
], UCInputOptionsLoader);
export { UCInputOptionsLoader };
