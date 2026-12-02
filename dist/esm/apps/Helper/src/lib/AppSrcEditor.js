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
import { APP_I18N_FILE_NAME, APP_I18N_NAME, APP_INDEX_FILE_NAME, APP_MANIFEST_FILE_NAME, APP_MANIFEST_NAME, APP_SRC_DIR_NAME, APP_SRC_UCDS_DIR_NAME, UC_DEF_FILE_NAME_SUFFIX, } from '../../../../convention.js';
import { IllegalArgumentError } from '../../../../error/index.js';
import { FSManagerItemInfoType, } from '../../../../std/index.js';
import { ucI18nKeyPrefix } from './funcs.js';
const UC_REG_PATH = ['ucReg'];
let AppSrcEditor = class AppSrcEditor {
    fsManager;
    srcCodeEditor;
    constructor(fsManager, srcCodeEditor) {
        this.fsManager = fsManager;
        this.srcCodeEditor = srcCodeEditor;
    }
    paths(appsPath, appName) {
        const root = this.fsManager.path(appsPath, appName);
        const src = this.fsManager.path(root, APP_SRC_DIR_NAME);
        return {
            i18n: this.fsManager.path(src, APP_I18N_FILE_NAME),
            index: this.fsManager.path(root, APP_INDEX_FILE_NAME),
            manifest: this.fsManager.path(src, APP_MANIFEST_FILE_NAME),
            root,
            ucds: this.fsManager.path(src, APP_SRC_UCDS_DIR_NAME),
        };
    }
    async appNames(appsPath) {
        if (!(await this.fsManager.exists(appsPath))) {
            return [];
        }
        const names = [];
        for await (const { path, type } of await this.fsManager.ls(appsPath)) {
            if (type === FSManagerItemInfoType.DIR &&
                (await this.fsManager.exists(this.paths(appsPath, path).manifest))) {
                names.push(path);
            }
        }
        return names.sort();
    }
    async assertAppExists(paths) {
        if (!(await this.fsManager.exists(paths.manifest))) {
            throw new IllegalArgumentError('err_unknown_app');
        }
    }
    async assertUCExists(paths, name) {
        if (!(await this.fsManager.exists(this.ucdFilePath(paths, name)))) {
            throw new IllegalArgumentError('err_unknown_uc');
        }
    }
    ucdFilePath(paths, name) {
        return this.fsManager.path(paths.ucds, `${name}${UC_DEF_FILE_NAME_SUFFIX}`);
    }
    async ucNamesFromFiles(paths) {
        if (!(await this.fsManager.exists(paths.ucds))) {
            return [];
        }
        const items = await this.fsManager.ls(paths.ucds);
        return items
            .filter(({ path, type }) => type === FSManagerItemInfoType.FILE &&
            path.endsWith(UC_DEF_FILE_NAME_SUFFIX))
            .map(({ path }) => path.slice(0, -UC_DEF_FILE_NAME_SUFFIX.length))
            .sort();
    }
    async registerUC(paths, metadata) {
        const src = await this.fsManager.cat(paths.manifest);
        const keys = await this.srcCodeEditor.objectKeys(src, APP_MANIFEST_NAME, UC_REG_PATH);
        if (!keys) {
            throw new IllegalArgumentError('err_invalid_manifest');
        }
        if (keys.includes(metadata.name)) {
            return false;
        }
        const entries = Object.entries(metadata)
            .filter(([, v]) => v !== undefined)
            .sort(([a], [b]) => (a < b ? -1 : 1));
        await this.fsManager.touch(paths.manifest, await this.srcCodeEditor.insertObjectProp(src, APP_MANIFEST_NAME, UC_REG_PATH, metadata.name, entries));
        return true;
    }
    async unregisterUC(paths, name) {
        const src = await this.fsManager.cat(paths.manifest);
        const keys = await this.srcCodeEditor.objectKeys(src, APP_MANIFEST_NAME, UC_REG_PATH);
        if (!keys?.includes(name)) {
            return false;
        }
        await this.fsManager.touch(paths.manifest, await this.srcCodeEditor.removeProp(src, APP_MANIFEST_NAME, UC_REG_PATH, name));
        return true;
    }
    async renameUCInManifest(paths, from, to) {
        let src = await this.fsManager.cat(paths.manifest);
        const value = await this.srcCodeEditor.valueText(src, APP_MANIFEST_NAME, [...UC_REG_PATH, from]);
        if (value === null) {
            return false;
        }
        src = await this.srcCodeEditor.removeProp(src, APP_MANIFEST_NAME, UC_REG_PATH, from);
        src = await this.srcCodeEditor.insertProp(src, APP_MANIFEST_NAME, UC_REG_PATH, to, value.replace(new RegExp(`(name\\s*:\\s*)(['"\`])${from}\\2`), `$1$2${to}$2`));
        await this.fsManager.touch(paths.manifest, src);
        return true;
    }
    async updateUCI18nKeys(paths, from, to) {
        if (!(await this.fsManager.exists(paths.i18n))) {
            return 0;
        }
        let src = await this.fsManager.cat(paths.i18n);
        const langs = (await this.srcCodeEditor.objectKeys(src, APP_I18N_NAME, [])) ?? [];
        const fromPrefix = ucI18nKeyPrefix(from);
        let count = 0;
        for (const lang of langs) {
            const keys = (await this.srcCodeEditor.objectKeys(src, APP_I18N_NAME, [
                lang,
            ])) ?? [];
            for (const key of keys) {
                if (!key.startsWith(fromPrefix)) {
                    continue;
                }
                const value = await this.srcCodeEditor.valueText(src, APP_I18N_NAME, [lang, key]);
                src = await this.srcCodeEditor.removeProp(src, APP_I18N_NAME, [lang], key);
                if (to !== null && value !== null) {
                    src = await this.srcCodeEditor.insertProp(src, APP_I18N_NAME, [lang], `${ucI18nKeyPrefix(to)}${key.slice(fromPrefix.length)}`, value);
                }
                count += 1;
            }
        }
        if (count > 0) {
            await this.fsManager.touch(paths.i18n, src);
        }
        return count;
    }
    async tsFiles(paths) {
        const items = await this.fsManager.ls(paths.root, {
            recursive: true,
            withFullPath: true,
        });
        return items
            .filter(({ path, type }) => type === FSManagerItemInfoType.FILE &&
            /\.tsx?$/.test(path) &&
            !path.includes('node_modules'))
            .map(({ path }) => path)
            .sort();
    }
    async mv(src, dest) {
        await this.fsManager.cp(src, dest);
        await this.fsManager.rm(src);
    }
};
AppSrcEditor = __decorate([
    injectable(),
    __param(0, inject('FSManager')),
    __param(1, inject('SrcCodeEditor')),
    __metadata("design:paramtypes", [Object, Object])
], AppSrcEditor);
export { AppSrcEditor };
