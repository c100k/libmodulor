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
import { ForbiddenError, UnauthorizedError } from '../../../error/index.js';
import { DEFAULT_UC_SEC_AT, } from '../../../uc/index.js';
import { BasicAuthenticationChecker } from './BasicAuthenticationChecker.js';
import { JWTAuthenticationChecker } from './JWTAuthenticationChecker.js';
import { PrivateApiKeyAuthenticationChecker } from './PrivateApiKeyAuthenticationChecker.js';
let AuthenticationChecker = class AuthenticationChecker {
    basicAuthenticationChecker;
    jwtAuthenticationChecker;
    privateApiKeyAuthenticationChecker;
    environmentManager;
    logger;
    ucPolicyFactory;
    constructor(basicAuthenticationChecker, jwtAuthenticationChecker, privateApiKeyAuthenticationChecker, environmentManager, logger, ucPolicyFactory) {
        this.basicAuthenticationChecker = basicAuthenticationChecker;
        this.jwtAuthenticationChecker = jwtAuthenticationChecker;
        this.privateApiKeyAuthenticationChecker = privateApiKeyAuthenticationChecker;
        this.environmentManager = environmentManager;
        this.logger = logger;
        this.ucPolicyFactory = ucPolicyFactory;
    }
    async exec({ authCookie, authorizationHeader, uc, }) {
        const { lifecycle: { server }, sec, } = uc.def;
        const authType = sec?.authType ?? DEFAULT_UC_SEC_AT;
        this.logger.trace('Checking auth', this.environmentManager.isProd()
            ? {
                authType,
                hasAuthCookie: authCookie !== undefined,
                hasAuthorizationHeader: authorizationHeader !== undefined,
            }
            : { authCookie, authorizationHeader, authType });
        const output = {
            allowed: false, // By default it's not allowed
            auth: null,
        };
        if (typeof server !== 'object') {
            return output;
        }
        const policy = (await this.ucPolicyFactory(server.policy));
        const canBeExecutedPreAuth = await policy.canBeExecutedPreAuth();
        if (canBeExecutedPreAuth) {
            const { allowed } = await policy.exec({
                uc,
            });
            output.allowed = allowed;
        }
        else {
            // Follows the OpenAPI spec : https://swagger.io/docs/specification/authentication
            const fromAuthHeader = authorizationHeader && !Array.isArray(authorizationHeader)
                ? authorizationHeader
                : undefined;
            const fromCookie = authCookie && !Array.isArray(authCookie)
                ? authCookie
                : undefined;
            switch (authType) {
                case 'apiKey':
                    if (fromAuthHeader) {
                        output.auth =
                            await this.privateApiKeyAuthenticationChecker.exec({
                                rawValue: fromAuthHeader,
                            });
                    }
                    break;
                case 'basic':
                    if (fromAuthHeader) {
                        output.auth =
                            await this.basicAuthenticationChecker.exec({
                                rawValue: fromAuthHeader,
                            });
                    }
                    break;
                case 'jwt':
                    if (fromCookie || fromAuthHeader) {
                        output.auth = await this.jwtAuthenticationChecker.exec({
                            rawValue: fromCookie ?? fromAuthHeader,
                        });
                    }
                    break;
                default:
                    authType;
            }
            uc.auth = output.auth;
            const { allowed } = await policy.exec({ uc });
            output.allowed = allowed;
        }
        if (!output.allowed) {
            if (uc.auth) {
                throw new ForbiddenError();
            }
            throw new UnauthorizedError();
        }
        return output;
    }
};
AuthenticationChecker = __decorate([
    injectable(),
    __param(0, inject(BasicAuthenticationChecker)),
    __param(1, inject(JWTAuthenticationChecker)),
    __param(2, inject(PrivateApiKeyAuthenticationChecker)),
    __param(3, inject('EnvironmentManager')),
    __param(4, inject('Logger')),
    __param(5, inject('Factory<UCPolicy>')),
    __metadata("design:paramtypes", [BasicAuthenticationChecker,
        JWTAuthenticationChecker,
        PrivateApiKeyAuthenticationChecker, Object, Object, Function])
], AuthenticationChecker);
export { AuthenticationChecker };
