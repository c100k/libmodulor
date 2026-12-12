import type { RequestListener } from 'node:http';
import { WordingManager } from '../../../../../i18n/index.js';
import type { ProductManifest } from '../../../../../product/index.js';
import type { Configurable, Logger, SettingsManager } from '../../../../../std/index.js';
import type { ServerManagerSettings } from '../../../server/ServerManager.js';
import { MCPServerRequestChecker } from '../../MCPServerRequestChecker.js';
import { MCPServerRequestHandler } from '../../MCPServerRequestHandler.js';
import type { MCPHTTPRequestHandlerBuilderInput } from '../MCPHTTPRequestHandlerBuilder.js';
import type { MCPHTTPNodeCoreRequestHandlerBuilder } from './types.js';
type S = Pick<ServerManagerSettings, 'server_req_body_max_bytes'>;
export declare class MCPHTTPNodeCoreProtocolRequestHandlerBuilder implements Configurable<S>, MCPHTTPNodeCoreRequestHandlerBuilder {
    private logger;
    private productManifest;
    private serverRequestChecker;
    private serverRequestHandler;
    private settingsManager;
    private wordingManager;
    constructor(logger: Logger, productManifest: ProductManifest, serverRequestChecker: MCPServerRequestChecker, serverRequestHandler: MCPServerRequestHandler, settingsManager: SettingsManager<S>, wordingManager: WordingManager);
    s(): S;
    exec({ ucs, ucManager, }: MCPHTTPRequestHandlerBuilderInput): RequestListener;
}
export {};
