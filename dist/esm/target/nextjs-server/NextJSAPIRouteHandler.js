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
import { cookies, headers } from 'next/headers.js';
import { redirect } from 'next/navigation.js';
import { NextResponse } from 'next/server.js';
import { IllegalArgumentError } from '../../error/index.js';
import { UCBuilder, ucTransportContract, } from '../../uc/index.js';
import { fromFormData, fromQueryParams } from '../../utils/index.js';
import { ServerRequestHandler, } from '../lib/server/ServerRequestHandler.js';
let NextJSAPIRouteHandler = class NextJSAPIRouteHandler {
    serverRequestHandler;
    settingsManager;
    ucBuilder;
    ucManager;
    constructor(serverRequestHandler, settingsManager, ucBuilder, ucManager) {
        this.serverRequestHandler = serverRequestHandler;
        this.settingsManager = settingsManager;
        this.ucBuilder = ucBuilder;
        this.ucManager = ucManager;
    }
    s() {
        return {
            server_req_body_max_bytes: this.settingsManager.get()('server_req_body_max_bytes'),
        };
    }
    async exec({ appManifest, req, ucd }) {
        const uc = this.ucBuilder.exec({ appManifest, auth: null, def: ucd });
        const { envelope } = ucTransportContract(uc).http;
        const { body, status } = await this.serverRequestHandler.exec({
            appManifest,
            envelope,
            req: this.toReq(req),
            res: this.toRes(),
            ucd,
            ucManager: this.ucManager,
        });
        if (!body) {
            return {
                res: new NextResponse(null, { status }),
            };
        }
        return {
            res: NextResponse.json(body, { status }),
        };
    }
    toReq(req) {
        const assertBodySize = () => {
            const length = req.headers.get('content-length');
            if (length === null && req.body !== null) {
                throw new IllegalArgumentError();
            }
            if (Number(length) > this.s().server_req_body_max_bytes) {
                throw new IllegalArgumentError('err_body_too_large');
            }
        };
        return {
            bodyFromFormData: async () => {
                assertBodySize();
                return fromFormData((await req.formData()));
            },
            bodyFromJSON: () => {
                assertBodySize();
                return req.json();
            },
            bodyFromQueryParams: async () => fromQueryParams(req.nextUrl),
            bodyRaw: req.body,
            cookie: async (name) => (await cookies()).get(name)?.value,
            header: async (name) => (await headers()).get(name) ?? undefined,
            method: req.method,
            secure: req.url.startsWith('https://'),
            url: req.url,
        };
    }
    toRes() {
        return {
            clearCookie: async (name) => {
                (await cookies()).delete(name);
            },
            redirect: (location) => redirect(location),
            setCookie: async ({ name, opts, val }) => {
                (await cookies()).set(name, val, opts);
            },
        };
    }
};
NextJSAPIRouteHandler = __decorate([
    injectable(),
    __param(0, inject(ServerRequestHandler)),
    __param(1, inject('SettingsManager')),
    __param(2, inject(UCBuilder)),
    __param(3, inject('UCManager')),
    __metadata("design:paramtypes", [ServerRequestHandler, Object, UCBuilder, Object])
], NextJSAPIRouteHandler);
export { NextJSAPIRouteHandler };
