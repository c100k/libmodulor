var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AppI18nChecker_1;
import { injectable } from 'inversify';
import { I18N_DEFAULT_LANG, } from '../../../i18n/index.js';
const ERR_I18N_MISMATCH = () => 'The languageCodes in app manifest must match with the keys in i18n';
const ERR_I18N_KEY_INVALID = (key) => `The i18n key '${key}' must respect the i18n key pattern`;
const ERR_I18N_LABEL_NO_DOT = (key) => `The i18n key '${key}' is a label, thus it should not end with a dot`;
const ERR_I18N_UNKNOWN_UC = (key, lang) => `The i18n key '${key}' for lang '${lang}' references a use case that is not in the app manifest`;
const ERR_I18N_MISSING_TRANS = (key, lang) => `The i18n key '${key}' is missing for lang '${lang}'`;
let AppI18nChecker = class AppI18nChecker {
    static { AppI18nChecker_1 = this; }
    static I18N_KEY_PATTERN = /(dt_([A-Z][A-Za-z0-9]+)_constr_format)|(dt_([A-Z][A-Za-z0-9]+)_([A-Za-z0-9]+)_(desc|label))|(err_([A-Za-z_]+))|(uc_([A-Z][A-Za-z0-9]+)_(client_confirm_(cancel|confirm|message|title)|desc|label|i_submit_(changing|idle|initializing|submitting)|op_(0|1)_(empty|label)))|(ucif_([a-z]([A-Za-z0-9_]+)?)_(desc|label))|(ucof_([a-z]([A-Za-z0-9_]+)?)_(desc|label))|(validation_([a-z]+)_([A-Z][A-Za-z0-9]+))/;
    static UC_KEY_PATTERN = /^uc_([A-Z][A-Za-z0-9]+)_/;
    output;
    constructor() {
        this.output = { errors: [] };
    }
    async exec({ appI18n, appManifest, ucDefSourcesCheckerOutput, }) {
        this.makeSureLanguagesAreConsistent(appI18n, appManifest);
        this.makeSureKeysAndLabelsAreValid(appI18n);
        this.makeSureUCKeysReferenceKnownUCs(appI18n, appManifest);
        this.makeSureNonDefaultLanguagesAreFullyTranslated(appI18n, ucDefSourcesCheckerOutput);
        return this.output;
    }
    makeSureLanguagesAreConsistent(appI18n, appManifest) {
        const inManifest = appManifest.languageCodes;
        const inI18n = Object.keys(appI18n);
        if (inManifest.join() !== inI18n.join()) {
            this.output.errors.push(ERR_I18N_MISMATCH());
        }
    }
    makeSureKeysAndLabelsAreValid(i18n) {
        for (const [_, translations] of Object.entries(i18n)) {
            if (!translations) {
                continue;
            }
            for (const [key, translation] of Object.entries(translations)) {
                const matches = key.match(AppI18nChecker_1.I18N_KEY_PATTERN);
                if (!matches) {
                    this.output.errors.push(ERR_I18N_KEY_INVALID(key));
                }
                if (key.endsWith('_label') &&
                    translation.endsWith('.') &&
                    !translation.endsWith('...')) {
                    this.output.errors.push(ERR_I18N_LABEL_NO_DOT(key));
                }
            }
        }
    }
    makeSureUCKeysReferenceKnownUCs(i18n, appManifest) {
        for (const [lang, translations] of Object.entries(i18n)) {
            if (!translations) {
                continue;
            }
            for (const key of Object.keys(translations)) {
                const ucName = key.match(AppI18nChecker_1.UC_KEY_PATTERN)?.[1];
                if (ucName && !(ucName in appManifest.ucReg)) {
                    this.output.errors.push(ERR_I18N_UNKNOWN_UC(key, lang));
                }
            }
        }
    }
    makeSureNonDefaultLanguagesAreFullyTranslated(i18n, ucDefSourcesCheckerOutput) {
        for (const [lang, translations] of Object.entries(i18n)) {
            if (!translations || lang === I18N_DEFAULT_LANG) {
                // We assume the code is in English so it's fine not to have all the translations in this language.
                // For instance, a field named "name" will be humanized as "Name", which is totally ok.
                continue;
            }
            for (const { metadataName, ioIFields, ioOPI0Fields, ioOPI1Fields, } of ucDefSourcesCheckerOutput.items) {
                this.checkUC(lang, translations, 'label', metadataName);
                for (const [prefix, fields] of [
                    ['ucif', ioIFields],
                    ['ucof', ioOPI0Fields],
                    ['ucof', ioOPI1Fields],
                ]) {
                    this.checkIOFields(lang, translations, prefix, 'label', fields);
                }
            }
        }
    }
    checkUC(lang, translations, suffix, metadataName) {
        if (!metadataName) {
            return;
        }
        this.checkKey(lang, translations, `uc_${metadataName.value}_${suffix}`);
    }
    checkIOFields(lang, translations, prefix, suffix, fields) {
        if (!fields) {
            return;
        }
        for (const f of fields) {
            this.checkKey(lang, translations, `${prefix}_${f.value.name}_${suffix}`);
        }
    }
    checkKey(lang, translations, key) {
        if (key in translations) {
            return;
        }
        this.output.errors.push(ERR_I18N_MISSING_TRANS(key, lang));
    }
};
AppI18nChecker = AppI18nChecker_1 = __decorate([
    injectable(),
    __metadata("design:paramtypes", [])
], AppI18nChecker);
export { AppI18nChecker };
