var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { injectable } from 'inversify';
import { APP_SRC_DIR_NAME } from '../../../convention.js';
const ERR_MANIFEST_NAME_MISMATCH = (name, folderName) => `The app manifest name '${name}' must be the same as the app folder name '${folderName}'`;
const ERR_MANIFEST_UC_NAME_MISMATCH = (key, name) => `The use case '${key}' must have the same name in its metadata (Got '${name}')`;
const ERR_MANIFEST_UCDS_MISMATCH = () => `The app manifest must list the use cases the same way as the file system in ${APP_SRC_DIR_NAME}`;
let AppManifestChecker = class AppManifestChecker {
    output;
    constructor() {
        this.output = { errors: [] };
    }
    async exec({ appManifest, appPath, ucdRefs, }) {
        this.output = { errors: [] };
        this.makeSureNameIsConsistent(appManifest, appPath);
        this.makeSureUCsAreConsistent(appManifest, ucdRefs);
        this.makeSureUCsNamesAreConsistent(appManifest);
        return this.output;
    }
    makeSureNameIsConsistent(appManifest, appPath) {
        const folderName = appPath.split(/[\\/]/).filter(Boolean).pop() ?? '';
        if (appManifest.name !== folderName) {
            this.output.errors.push(ERR_MANIFEST_NAME_MISMATCH(appManifest.name, folderName));
        }
    }
    makeSureUCsAreConsistent(appManifest, ucdRefs) {
        const inManifest = Object.keys(appManifest.ucReg);
        const inUCDefs = ucdRefs.map((ucdRef) => ucdRef.name);
        if (inManifest.join() !== inUCDefs.join()) {
            this.output.errors.push(ERR_MANIFEST_UCDS_MISMATCH());
        }
    }
    makeSureUCsNamesAreConsistent(appManifest) {
        for (const [key, { name }] of Object.entries(appManifest.ucReg)) {
            if (key !== name) {
                this.output.errors.push(ERR_MANIFEST_UC_NAME_MISMATCH(key, name));
            }
        }
    }
};
AppManifestChecker = __decorate([
    injectable(),
    __metadata("design:paramtypes", [])
], AppManifestChecker);
export { AppManifestChecker };
