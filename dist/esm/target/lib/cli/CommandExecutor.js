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
var CommandExecutor_1;
import { inject, injectable, optional } from 'inversify';
import { TFile, } from '../../../dt/index.js';
import { WordingManager } from '../../../i18n/index.js';
import { FSManagerItemInfoType, } from '../../../std/index.js';
import { UCOutputSideEffectType, ucifMustBeFilledManually, ucNeedsClientConfirm, } from '../../../uc/index.js';
import { OSC7501Reporter } from './OSC7501Reporter.js';
import { print, printError } from './renderer.js';
let CommandExecutor = class CommandExecutor {
    static { CommandExecutor_1 = this; }
    authDataStore;
    fsManager;
    fileMetadataManager;
    i18nManager;
    jwtManager;
    osc7501Reporter;
    promptManager;
    ucManager;
    wordingManager;
    static DEFAULT_VERSION = '0.0.0';
    static VERSION_FILE_NAME = 'package.json';
    static VERSION_FETCH_MAX_TRIES = 10;
    static VERSION_FETCH_START_PATH = import.meta.dirname;
    constructor(authDataStore, fsManager, fileMetadataManager, i18nManager, jwtManager, osc7501Reporter, promptManager, ucManager, wordingManager) {
        this.authDataStore = authDataStore;
        this.fsManager = fsManager;
        this.fileMetadataManager = fileMetadataManager;
        this.i18nManager = i18nManager;
        this.jwtManager = jwtManager;
        this.osc7501Reporter = osc7501Reporter;
        this.promptManager = promptManager;
        this.ucManager = ucManager;
        this.wordingManager = wordingManager;
    }
    async exec({ uc }) {
        try {
            await this.osc7501Reporter.exec({
                state: 'working',
            });
            uc.auth = await this.auth();
            await this.promptForSensitiveFields(uc);
            if (ucNeedsClientConfirm(uc.def)) {
                await this.osc7501Reporter.exec({
                    kind: 'permission',
                    state: 'blocked',
                });
            }
            const confirmed = await this.ucManager.confirmClient(uc);
            if (!confirmed) {
                await this.osc7501Reporter.exec({
                    state: 'idle',
                });
                return;
            }
            await this.osc7501Reporter.exec({
                state: 'working',
            });
            await this.formatUCInput(uc);
            const ucor = await this.ucManager.execClient(uc, {
                stream: {
                    onClose: async () => { },
                    onData: async (ucor) => {
                        print(JSON.stringify(ucor.output()));
                    },
                    onDone: async () => { },
                },
            });
            await this.applySideEffects(ucor);
            const output = ucor.output();
            if (output) {
                print(JSON.stringify(output));
            }
            await this.osc7501Reporter.exec({
                state: 'done',
            });
        }
        catch (err) {
            await this.osc7501Reporter.exec({
                msg: this.i18nManager.t(typeof err === 'string' ? err : err.message),
                state: 'error',
            });
            printError(this.i18nManager, err);
            if (typeof process !== 'undefined') {
                process.exitCode = 1;
            }
        }
    }
    fieldsForFlags(uc) {
        return uc.inputFieldsInsensitive();
    }
    async version() {
        let i = 0;
        let currentPath = CommandExecutor_1.VERSION_FETCH_START_PATH;
        let file;
        while (i < CommandExecutor_1.VERSION_FETCH_MAX_TRIES && !file) {
            const items = await this.fsManager.ls(currentPath, {
                withFullPath: true,
            });
            file = items.find((i) => i.type === FSManagerItemInfoType.FILE &&
                i.path.endsWith(CommandExecutor_1.VERSION_FILE_NAME));
            i += 1;
            currentPath = this.fsManager.path(currentPath, '..');
        }
        if (!file) {
            return CommandExecutor_1.DEFAULT_VERSION;
        }
        const contents = await this.fsManager.cat(file.path);
        try {
            const { version } = JSON.parse(contents);
            return version;
        }
        catch (_err) {
            return CommandExecutor_1.DEFAULT_VERSION;
        }
    }
    async applySideEffects(ucor) {
        for (const { type } of ucor.ucd().io.o?.sideEffects ?? []) {
            switch (type) {
                case UCOutputSideEffectType.CLEAR_AUTH:
                    await this.authDataStore?.set(null);
                    break;
                case UCOutputSideEffectType.REDIRECT:
                    break;
                case UCOutputSideEffectType.SET_AUTH: {
                    const item = ucor.canItem00()
                        ? ucor.item00().item
                        : undefined;
                    if (item && 'jwt' in item && typeof item.jwt === 'string') {
                        await this.authDataStore?.set(item.jwt);
                    }
                    break;
                }
                default:
                    (type);
            }
        }
    }
    async auth() {
        const jwt = await this.authDataStore?.get();
        if (!jwt || !this.jwtManager) {
            return null;
        }
        return this.jwtManager.decodeUnsafe(jwt);
    }
    async formatFilePathToFile(path) {
        let name = 'tmp-1'; // Fine if not unique because never saved as is
        const bytes = await this.fsManager.catBytes(path);
        const blob = bytes;
        // TODO : Optimize this for large files
        // It loads them in memory for nothing, except getting the metadata
        const tmpFile = new File([blob], name);
        const { ext, mimeType } = await this.fileMetadataManager.info(tmpFile);
        name = ext ? `${name}.${ext}` : name;
        return new File([blob], name, {
            type: mimeType,
        });
    }
    async formatUCInput(uc) {
        for (const f of uc.inputFields) {
            const val = f.getValue();
            if (!val || !(f.def.type instanceof TFile)) {
                continue;
            }
            const file = await this.formatFilePathToFile(val);
            f.setVal(file);
        }
    }
    async promptForSensitiveFields(uc) {
        const fields = uc
            .inputFieldsSensitive()
            .filter((f) => ucifMustBeFilledManually(f.def, { noContext: true }));
        const idx = 0;
        const total = fields.length;
        for (const f of fields) {
            const { desc, label } = this.wordingManager.ucif(f);
            const help = desc ? ` (${desc})` : '';
            const invite = `${label}${help}`;
            await this.osc7501Reporter.exec({
                kind: 'question',
                msg: invite,
                progress: Math.floor((idx / total) * 100),
                state: 'blocked',
            });
            await this.promptManager.prompt(invite, {
                validate: async (v) => {
                    f.setVal(v);
                    const validation = f.validate();
                    const violation = validation.get();
                    if (!violation) {
                        return true;
                    }
                    const [key, expected] = violation;
                    const message = this.i18nManager.t(key, {
                        vars: { expected },
                    });
                    printError(this.i18nManager, message);
                    return false;
                },
            });
        }
    }
};
CommandExecutor = CommandExecutor_1 = __decorate([
    injectable(),
    __param(0, inject('AuthDataStore')),
    __param(0, optional()),
    __param(1, inject('FSManager')),
    __param(2, inject('FileMetadataManager')),
    __param(3, inject('I18nManager')),
    __param(4, inject('JWTManager')),
    __param(4, optional()),
    __param(5, inject(OSC7501Reporter)),
    __param(6, inject('PromptManager')),
    __param(7, inject('UCManager')),
    __param(8, inject(WordingManager)),
    __metadata("design:paramtypes", [Object, Object, Object, Object, Object, OSC7501Reporter, Object, Object, WordingManager])
], CommandExecutor);
export { CommandExecutor };
