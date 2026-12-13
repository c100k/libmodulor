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
var FSAuthDataStore_1;
import { inject, injectable } from 'inversify';
/**
 * Stores the JWT in a plain file, so it survives between processes (e.g. successive CLI commands)
 *
 * UNSAFE : the token is written in clear on disk.
 * Any process running as the same user can read it and act on behalf of the user until it expires.
 * It can also end up in backups, synced folders or a dotfiles repository.
 * The file is restricted to its owner (0600), which only protects it from the other users of the machine.
 *
 * For anything else than local development, implement `AuthDataStore` on top of the OS keychain
 * (e.g. macOS Keychain, Windows Credential Manager, libsecret) and bind it instead.
 */
let FSAuthDataStore = class FSAuthDataStore {
    static { FSAuthDataStore_1 = this; }
    fsManager;
    settingsManager;
    static FILE_MODE = 0o600;
    constructor(fsManager, settingsManager) {
        this.fsManager = fsManager;
        this.settingsManager = settingsManager;
    }
    s() {
        return {
            fs_auth_data_store_file_path: this.settingsManager.get()('fs_auth_data_store_file_path'),
        };
    }
    async get() {
        const path = this.s().fs_auth_data_store_file_path;
        if (!(await this.fsManager.exists(path))) {
            return null;
        }
        const jwt = (await this.fsManager.cat(path)).trim();
        return jwt || null;
    }
    async set(jwt) {
        const path = this.s().fs_auth_data_store_file_path;
        if (!jwt) {
            if (await this.fsManager.exists(path)) {
                await this.fsManager.rm(path);
            }
            return;
        }
        await this.fsManager.mkdir(this.fsManager.path(path, '..'), {
            recursive: true,
        });
        // Restrict the file before writing the token, so it is never readable by others, even briefly
        await this.fsManager.touch(path, '');
        await this.fsManager.chmod(path, FSAuthDataStore_1.FILE_MODE);
        await this.fsManager.touch(path, jwt);
    }
};
FSAuthDataStore = FSAuthDataStore_1 = __decorate([
    injectable(),
    __param(0, inject('FSManager')),
    __param(1, inject('SettingsManager')),
    __metadata("design:paramtypes", [Object, Object])
], FSAuthDataStore);
export { FSAuthDataStore };
