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
import { capitalize, safeEqual } from '../../../utils/index.js';
let BasicAuthenticationChecker = class BasicAuthenticationChecker {
    bufferManager;
    environmentManager;
    logger;
    settingsManager;
    constructor(bufferManager, environmentManager, logger, settingsManager) {
        this.bufferManager = bufferManager;
        this.environmentManager = environmentManager;
        this.logger = logger;
        this.settingsManager = settingsManager;
    }
    s() {
        return {
            server_basic_auth_entries: this.settingsManager.get()('server_basic_auth_entries'),
        };
    }
    async exec({ rawValue }) {
        const basicAuth = rawValue?.replace(/^Basic /, '');
        if (!basicAuth) {
            return null;
        }
        const decoded = this.bufferManager.decodeBase64(basicAuth);
        const sepIdx = decoded.indexOf(':');
        const username = sepIdx >= 0 ? decoded.slice(0, sepIdx) : decoded;
        const password = sepIdx >= 0 ? decoded.slice(sepIdx + 1) : '';
        this.logger.trace('Credentials', this.environmentManager.isProd()
            ? { username }
            : { password, username });
        if (!username || !password) {
            return null;
        }
        const entries = this.s().server_basic_auth_entries;
        if (!Object.hasOwn(entries, username)) {
            return null;
        }
        const realPassword = entries[username];
        if (!realPassword) {
            return null;
        }
        const passwordsMatch = safeEqual(password, realPassword);
        if (!passwordsMatch) {
            return null;
        }
        // TODO : Improve this by fetching data from a data store for example
        return {
            organization: {
                id: '',
            },
            role: username === 'admin' ? 'admin' : 'regular',
            user: {
                firstname: capitalize(username),
                id: '',
                initials: '',
            },
        };
    }
};
BasicAuthenticationChecker = __decorate([
    injectable(),
    __param(0, inject('BufferManager')),
    __param(1, inject('EnvironmentManager')),
    __param(2, inject('Logger')),
    __param(3, inject('SettingsManager')),
    __metadata("design:paramtypes", [Object, Object, Object, Object])
], BasicAuthenticationChecker);
export { BasicAuthenticationChecker };
