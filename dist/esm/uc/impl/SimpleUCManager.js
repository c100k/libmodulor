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
var SimpleUCManager_1;
import { Container, inject, injectable, optional, } from 'inversify';
import { ForbiddenError } from '../../error/index.js';
import { CONTAINER_OPTS } from '../../utils/ioc/container.js';
import { ucNeedsClientConfirm, } from '../client.js';
import { UCExecMode } from '../exec.js';
import { UCOutputReader } from '../helpers/UCOutputReader.js';
import { rInput } from '../utils/rInput.js';
import { UCExecChecker } from '../workers/UCExecChecker.js';
import { UCInputFilesProcessor } from '../workers/UCInputFilesProcessor.js';
import { UCInputOptionsChecker } from '../workers/UCInputOptionsChecker.js';
import { UCInputValidator } from '../workers/UCInputValidator.js';
let SimpleUCManager = SimpleUCManager_1 = class SimpleUCManager {
    ucClientConfirmManager;
    clockManager;
    container;
    cryptoManager;
    logger;
    ucDataStore;
    ucExecChecker;
    ucInputFilesProcessor;
    ucInputOptionsChecker;
    ucInputValidator;
    ucInitFactory;
    scoped;
    // WARNING : This property makes this class "thread unsafe". Be careful how you inject it into your components.
    tx;
    constructor(ucClientConfirmManager, clockManager, container, cryptoManager, logger, ucDataStore, ucExecChecker, ucInputFilesProcessor, ucInputOptionsChecker, ucInputValidator, ucInitFactory, scoped) {
        this.ucClientConfirmManager = ucClientConfirmManager;
        this.clockManager = clockManager;
        this.container = container;
        this.cryptoManager = cryptoManager;
        this.logger = logger;
        this.ucDataStore = ucDataStore;
        this.ucExecChecker = ucExecChecker;
        this.ucInputFilesProcessor = ucInputFilesProcessor;
        this.ucInputOptionsChecker = ucInputOptionsChecker;
        this.ucInputValidator = ucInputValidator;
        this.ucInitFactory = ucInitFactory;
        this.scoped = scoped;
        this.tx = undefined;
    }
    async commitTx() {
        if (!this.tx) {
            throw new Error('The tx is not defined, therefore it cannot be committed');
        }
        await this.tx.ref.commit();
        this.tx = undefined;
    }
    async confirmClient(uc) {
        const { def } = uc;
        if (!ucNeedsClientConfirm(def)) {
            return true;
        }
        return this.ucClientConfirmManager.exec(def);
    }
    async execClient(uc, opts) {
        if (!this.scoped) {
            return this.scope().execClient(uc, opts);
        }
        const { lifecycle, metadata } = uc.def;
        const { client, server } = lifecycle;
        if (!client) {
            throw new Error(`The use case ${metadata.name} has no client lifecycle`);
        }
        // Always check the right to execute, even if done when displaying the control
        const { allowed } = await this.ucExecChecker.exec({
            lifecycle: 'client',
            uc,
        });
        if (!allowed) {
            throw new ForbiddenError();
        }
        this.ucInputValidator.exec({ uc });
        await this.ucInputOptionsChecker.exec({
            lifecycle: 'client',
            uc,
        });
        // Process the file client side only if it is not sent to the server
        // Be careful with some edge cases where the file needs to be uploaded somewhere else.
        // Note that we cannot check server !== true because in some cases, the server is not stripped (e.g. tests, node cli client, etc.).
        if (server === undefined) {
            await this.ucInputFilesProcessor.exec({ uc });
        }
        const main = this.container.get(client.main);
        const streamOpts = opts?.stream;
        const output = await main.exec({
            opts: {
                registerAbort: opts?.registerAbort,
                stream: streamOpts
                    ? {
                        onClose: streamOpts.onClose,
                        onData: (output) => streamOpts.onData(new UCOutputReader(uc.def, output ?? undefined)),
                        onDone: streamOpts.onDone,
                    }
                    : undefined,
            },
            uc,
        });
        return new UCOutputReader(uc.def, output ?? undefined);
    }
    async execServer(uc, opts) {
        if (!this.scoped) {
            return this.scope().execServer(uc, opts);
        }
        const { lifecycle, metadata } = uc.def;
        const { server } = lifecycle;
        if (typeof server !== 'object') {
            throw new Error(`The use case ${metadata.name} has no server lifecycle`);
        }
        // Always check the right to execute, even if done when displaying the control
        const { allowed } = await this.ucExecChecker.exec({
            lifecycle: 'server',
            uc,
        });
        if (!allowed) {
            throw new ForbiddenError();
        }
        this.ucInputValidator.exec({ uc });
        await this.ucInputOptionsChecker.exec({
            lifecycle: 'server',
            uc,
        });
        await this.ucInputFilesProcessor.exec({ uc });
        const main = this.container.get(server.main);
        const output = main.exec({
            opts: {
                stream: opts?.stream,
            },
            uc,
        });
        return output;
    }
    async initServer(uc) {
        const { lifecycle, metadata } = uc.def;
        const { server } = lifecycle;
        if (typeof server !== 'object') {
            return;
        }
        if (!server.init) {
            return;
        }
        this.logger.info('Initializing ucd', { name: metadata.name });
        const init = (await this.ucInitFactory(server.init));
        await init.exec();
    }
    async startTx() {
        this.tx = {
            ref: await this.ucDataStore.startTx(),
        };
    }
    async persist(uc, data, opts) {
        const record = {
            aggregateId: opts?.aggregateId || this.cryptoManager.randomUUID(),
            appName: uc.appManifest.name,
            createdAt: this.clockManager.now(),
            data: data || null,
            executionMode: opts?.executionMode || UCExecMode.USER,
            id: this.cryptoManager.randomUUID(),
            input: rInput(uc, { ignoreTransient: true }),
            name: uc.def.metadata.name,
            organizationId: opts?.organizationId || uc.auth?.organization.id || null,
            userId: uc.auth?.user.id || null,
        };
        await this.ucDataStore.write(record, { tx: this.tx });
        return record;
    }
    async persistProjection(name, data) {
        return this.ucDataStore.writeProjection(name, data, {
            tx: this.tx,
        });
    }
    async rollbackTx() {
        if (!this.tx) {
            throw new Error('The tx is not defined, therefore it cannot be rollbacked');
        }
        await this.tx.ref.rollback();
        this.tx = undefined;
    }
    scope() {
        const child = new Container({
            ...CONTAINER_OPTS,
            parent: this.container,
        });
        child.bind('Container').toConstantValue(child);
        child.bind('UCExecScoped').toConstantValue(true);
        child
            .bind('UCManager')
            .to(SimpleUCManager_1)
            .inSingletonScope();
        return child.get('UCManager');
    }
};
SimpleUCManager = SimpleUCManager_1 = __decorate([
    injectable(),
    __param(0, inject('UCClientConfirmManager')),
    __param(1, inject('ClockManager')),
    __param(2, inject('Container')),
    __param(3, inject('CryptoManager')),
    __param(4, inject('Logger')),
    __param(5, inject('UCDataStore')),
    __param(6, inject(UCExecChecker)),
    __param(7, inject(UCInputFilesProcessor)),
    __param(8, inject(UCInputOptionsChecker)),
    __param(9, inject(UCInputValidator)),
    __param(10, inject('Factory<UCInit>')),
    __param(11, inject('UCExecScoped')),
    __param(11, optional()),
    __metadata("design:paramtypes", [Object, Object, Container, Object, Object, Object, UCExecChecker,
        UCInputFilesProcessor,
        UCInputOptionsChecker,
        UCInputValidator, Function, Boolean])
], SimpleUCManager);
export { SimpleUCManager };
