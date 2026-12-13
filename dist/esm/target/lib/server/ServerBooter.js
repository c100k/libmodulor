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
import { logDevWarning } from '../../../error/index.js';
import { ProductUCsLoader, } from '../../../product/index.js';
import { ucTransportContract, } from '../../../uc/index.js';
import { OpenAPISpecBuilder } from '../openapi/OpenAPISpecBuilder.js';
import { shouldMountUC } from './funcs.js';
import { ServerInstaller } from './ServerInstaller.js';
let ServerBooter = class ServerBooter {
    emailManager;
    environmentManager;
    fsManager;
    i18nManager;
    jobManager;
    openAPISpecBuilder;
    logger;
    productUCsLoader;
    serverManager;
    serverInstaller;
    settingsManager;
    ucManager;
    constructor(emailManager, environmentManager, fsManager, i18nManager, jobManager, openAPISpecBuilder, logger, productUCsLoader, serverManager, serverInstaller, settingsManager, ucManager) {
        this.emailManager = emailManager;
        this.environmentManager = environmentManager;
        this.fsManager = fsManager;
        this.i18nManager = i18nManager;
        this.jobManager = jobManager;
        this.openAPISpecBuilder = openAPISpecBuilder;
        this.logger = logger;
        this.productUCsLoader = productUCsLoader;
        this.serverManager = serverManager;
        this.serverInstaller = serverInstaller;
        this.settingsManager = settingsManager;
        this.ucManager = ucManager;
    }
    s() {
        return {
            server_expose_mcp: this.settingsManager.get()('server_expose_mcp'),
            server_expose_mcp_at: this.settingsManager.get()('server_expose_mcp_at'),
            server_expose_openapi_spec: this.settingsManager.get()('server_expose_openapi_spec'),
            server_expose_openapi_spec_at: this.settingsManager.get()('server_expose_openapi_spec_at'),
            server_static_dir_path: this.settingsManager.get()('server_static_dir_path'),
            server_tmp_path: this.settingsManager.get()('server_tmp_path'),
        };
    }
    async exec({ appsRootPath, autoMountUCs = true, srcImporter, }) {
        if (!this.environmentManager.isProd()) {
            logDevWarning('NODE_ENV is not production');
        }
        this.logger.info('Initializing i18n manager');
        await this.i18nManager.init();
        this.logger.info('Installing');
        await this.serverInstaller.exec();
        this.logger.info('Initializing job manager');
        await this.jobManager.init();
        this.logger.info('Verifying email manager');
        await this.emailManager.verify();
        this.logger.info('Initializing server manager');
        await this.serverManager.init();
        const mountedUCs = [];
        if (autoMountUCs) {
            const ucs = await this.productUCsLoader.exec({
                appsRootPath,
                srcImporter,
            });
            for await (const uc of ucs) {
                const mounted = await this.mountUC(uc);
                if (!mounted) {
                    continue;
                }
                mountedUCs.push(uc);
            }
        }
        const staticDirPath = this.s().server_static_dir_path;
        if (staticDirPath) {
            if (!(await this.fsManager.exists(staticDirPath))) {
                throw new Error(`Static dir '${staticDirPath}' does not exist`);
            }
            this.logger.info('Mounting static dir', { staticDirPath });
            await this.serverManager.mountStaticDir(staticDirPath);
        }
        const tmpDirPath = this.s().server_tmp_path;
        if (!(await this.fsManager.exists(tmpDirPath))) {
            await this.fsManager.mkdir(tmpDirPath);
        }
        if (this.s().server_expose_openapi_spec) {
            const at = this.s().server_expose_openapi_spec_at;
            this.logger.info('Mounting OpenAPI spec', {
                at,
                mountedUCs: mountedUCs.length,
            });
            const { spec } = await this.openAPISpecBuilder.exec({
                ucs: mountedUCs,
            });
            await this.serverManager.mountOpenAPISpec(spec, at);
        }
        if (this.s().server_expose_mcp) {
            const at = this.s().server_expose_mcp_at;
            this.logger.info('Mounting MCP', {
                at,
                mountedUCs: mountedUCs.length,
            });
            await this.serverManager.mountMCP(mountedUCs, at);
        }
        await this.serverManager.warmUp();
        await this.serverManager.start();
    }
    async mountUC(uc) {
        const { sec } = uc.def;
        const contract = ucTransportContract(uc);
        const { mountingPoint } = contract;
        const shouldNotMountReason = shouldMountUC(uc.def);
        if (shouldNotMountReason) {
            this.logger.debug(`Not mounting ${mountingPoint}`, {
                reason: shouldNotMountReason,
            });
            return false;
        }
        this.logger.info(`Mounting ${mountingPoint}`, {
            contract,
            sec,
        });
        await this.ucManager.initServer(uc);
        await this.serverManager.mount(uc.appManifest, uc.def, contract);
        return true;
    }
};
ServerBooter = __decorate([
    injectable(),
    __param(0, inject('EmailManager')),
    __param(1, inject('EnvironmentManager')),
    __param(2, inject('FSManager')),
    __param(3, inject('I18nManager')),
    __param(4, inject('JobManager')),
    __param(5, inject(OpenAPISpecBuilder)),
    __param(6, inject('Logger')),
    __param(7, inject(ProductUCsLoader)),
    __param(8, inject('ServerManager')),
    __param(9, inject(ServerInstaller)),
    __param(10, inject('SettingsManager')),
    __param(11, inject('UCManager')),
    __metadata("design:paramtypes", [Object, Object, Object, Object, Object, OpenAPISpecBuilder, Object, ProductUCsLoader, Object, ServerInstaller, Object, Object])
], ServerBooter);
export { ServerBooter };
