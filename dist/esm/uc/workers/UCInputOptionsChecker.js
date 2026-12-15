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
import { IllegalArgumentError } from '../../error/index.js';
import { WordingManager } from '../../i18n/index.js';
import { isBlank } from '../../utils/index.js';
import { UCInputOptionsLoader } from './UCInputOptionsLoader.js';
let UCInputOptionsChecker = class UCInputOptionsChecker {
    i18nManager;
    ucInputOptionsLoader;
    wordingManager;
    constructor(i18nManager, ucInputOptionsLoader, wordingManager) {
        this.i18nManager = i18nManager;
        this.ucInputOptionsLoader = ucInputOptionsLoader;
        this.wordingManager = wordingManager;
    }
    async exec({ lifecycle, uc }) {
        const fields = uc.inputFields.filter((f) => f.def.type.hasOptionsFromUC() &&
            f.def.type.hasStrictOptions() &&
            !isBlank(f.getValue()));
        if (fields.length === 0) {
            return;
        }
        for (const f of fields) {
            const value = f.getValue();
            const values = Array.isArray(value) ? value : [value];
            const options = (await this.ucInputOptionsLoader.check({
                f,
                lifecycle,
                uc,
                values,
            })) ??
                (await this.ucInputOptionsLoader.exec({ f, lifecycle, uc }));
            const allowed = (options ?? []).map((o) => o.value);
            if (values.every((v) => allowed.includes(v))) {
                continue;
            }
            const { label } = this.wordingManager.ucif(f);
            let message = this.i18nManager.t('validation_oneOf');
            message = `${message.charAt(0).toLowerCase()}${message.slice(1)}`;
            throw new IllegalArgumentError(`${label} ${message}`.trim());
        }
    }
};
UCInputOptionsChecker = __decorate([
    injectable(),
    __param(0, inject('I18nManager')),
    __param(1, inject(UCInputOptionsLoader)),
    __param(2, inject(WordingManager)),
    __metadata("design:paramtypes", [Object, UCInputOptionsLoader,
        WordingManager])
], UCInputOptionsChecker);
export { UCInputOptionsChecker };
