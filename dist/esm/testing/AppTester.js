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
import { I18nEN } from '../i18n/locales/en.js';
import { FAKE_USER_ADMIN, formatFQUCName, UCBuilder, ucTransportContract, } from '../uc/index.js';
// We inject directly the implementation because we'll generate all the reports and not only the one that is bound to the interface.
// We can plan a setting à la Vitest where we specify the types of reports to generate though.
import { SimpleHTMLAppTestReportEmitter } from './impl/SimpleHTMLAppTestReportEmitter.js';
import { optsAllSet } from './opts.js';
import { defaultUCAuthSetters } from './uc-auth.js';
import { allWithExamples, defaultUCInputFillers, } from './uc-input.js';
import { awaitForSrcImport } from './utils.js';
import { AppTesterCtxInitializer } from './workers/AppTesterCtxInitializer.js';
import { AppFolderChecker } from './workers/checkers/AppFolderChecker.js';
import { AppI18nChecker } from './workers/checkers/AppI18nChecker.js';
import { AppIndexChecker } from './workers/checkers/AppIndexChecker.js';
import { AppManifestChecker } from './workers/checkers/AppManifestChecker.js';
import { UCDefChecker } from './workers/checkers/UCDefChecker.js';
import { UCDefSourcesChecker, } from './workers/checkers/UCDefSourcesChecker.js';
import { UCExecutor } from './workers/UCExecutor.js';
const ERR_UCD_NOT_FOUND = (ucName) => `Could not find a ucd for ${ucName}`;
let AppTester = class AppTester {
    appDocsEmitter;
    appFolderChecker;
    appI18nChecker;
    appIndexChecker;
    appManifestChecker;
    appTesterCtxInitializer;
    serverManager;
    simpleHTMLAppTestReportEmitter;
    ucBuilder;
    ucDefChecker;
    ucDefSourcesChecker;
    ucExecutor;
    configurator;
    ctx;
    /**
     * We use a "safe" one to avoid any "infinite loop" while trying to import/resolve a file.
     * This can happen in case of circular dependencies for example.
     */
    safeSrcImporter;
    ucds;
    // biome-ignore lint/suspicious/noExplicitAny: can be anything
    testResults;
    testSummary;
    ucDefSourcesCheckerOutput;
    constructor(appDocsEmitter, appFolderChecker, appI18nChecker, appIndexChecker, appManifestChecker, appTesterCtxInitializer, serverManager, simpleHTMLAppTestReportEmitter, ucBuilder, ucDefChecker, ucDefSourcesChecker, ucExecutor) {
        this.appDocsEmitter = appDocsEmitter;
        this.appFolderChecker = appFolderChecker;
        this.appI18nChecker = appI18nChecker;
        this.appIndexChecker = appIndexChecker;
        this.appManifestChecker = appManifestChecker;
        this.appTesterCtxInitializer = appTesterCtxInitializer;
        this.serverManager = serverManager;
        this.simpleHTMLAppTestReportEmitter = simpleHTMLAppTestReportEmitter;
        this.ucBuilder = ucBuilder;
        this.ucDefChecker = ucDefChecker;
        this.ucDefSourcesChecker = ucDefSourcesChecker;
        this.ucExecutor = ucExecutor;
        this.ucds = new Map();
        this.testResults = [];
        this.testSummary = {
            counts: {
                danger: 0,
                success: 0,
                warning: 0,
            },
        };
    }
    async checkAppFolder() {
        const { errors } = await this.appFolderChecker.exec({
            appPath: this.ctx.appPath,
        });
        if (errors.length > 0) {
            throw new Error(errors.join('\n'));
        }
    }
    async checkAppI18n() {
        if (!this.ucDefSourcesCheckerOutput) {
            throw new Error('checkUCDSources must be called before checkAppI18n');
        }
        const { errors } = await this.appI18nChecker.exec({
            appI18n: this.ctx.appI18n,
            appManifest: this.ctx.appManifest,
            ucDefSourcesCheckerOutput: this.ucDefSourcesCheckerOutput,
        });
        if (errors.length > 0) {
            throw new Error(errors.join('\n'));
        }
    }
    async checkAppIndex() {
        const { errors } = await this.appIndexChecker.exec({
            appPath: this.ctx.appPath,
        });
        if (errors.length > 0) {
            throw new Error(errors.join('\n'));
        }
    }
    async checkAppManifest() {
        const { errors } = await this.appManifestChecker.exec({
            appManifest: this.ctx.appManifest,
            appPath: this.ctx.appPath,
            ucdRefs: this.ctx.ucdRefs,
        });
        if (errors.length > 0) {
            throw new Error(errors.join('\n'));
        }
    }
    async checkUCDSources() {
        this.ucDefSourcesCheckerOutput = await this.ucDefSourcesChecker.exec({
            ctx: this.ctx,
        });
    }
    async checkUC(ucdRef) {
        const { errors, ucd } = await this.ucDefChecker.exec({ ucdRef });
        if (errors.length > 0) {
            throw new Error(errors.join('\n'));
        }
        if (ucd) {
            this.ucds.set(ucdRef.name, ucd);
        }
    }
    async execArgs(ucdRef) {
        // Auth setters
        const defaultASs = defaultUCAuthSetters();
        let asEntries = Object.entries(defaultASs);
        const asConfig = await this.configurator.authSettersConfig();
        if (asConfig) {
            const { add, exclude } = asConfig;
            if (exclude) {
                for (const asName of exclude) {
                    asEntries = asEntries.filter(([name]) => name !== asName);
                }
            }
            if (add) {
                asEntries.push(...Object.entries(add));
            }
        }
        // Input fillers
        const defaultIFs = defaultUCInputFillers();
        const ifEntries = Object.entries(defaultIFs);
        const specificIFs = await this.configurator.inputFillers();
        const specificIFsForUC = specificIFs?.get(ucdRef.name);
        if (specificIFsForUC) {
            ifEntries.push(...Object.entries(specificIFsForUC));
        }
        const data = [];
        for (const [authName, auth] of asEntries) {
            for (const [inputFillerName, inputFiller] of ifEntries) {
                data.push({
                    auth,
                    authName: authName,
                    inputFiller,
                    inputFillerName,
                });
            }
        }
        return data;
    }
    async execFlow(flow) {
        const output = [];
        const { auth, authName, setup, steps } = flow;
        await setup?.(this.ctx);
        // @ts-expect-error
        for await (const [ucd, inputOverride] of steps) {
            const inputOverrides = inputOverride?.(output);
            // biome-ignore lint/suspicious/noExplicitAny: can be anything
            const inputFiller = (uc) => {
                allWithExamples(uc);
                if (inputOverrides) {
                    for (const [k, v] of Object.entries(inputOverrides)) {
                        uc.inputField(k).setVal(v);
                    }
                }
            };
            const res = await this.execUC({
                auth,
                authName,
                inputFiller,
                inputFillerName: inputOverrides
                    ? 'ALL_WITH_EXAMPLES_WITH_OVERRIDES'
                    : 'ALL_WITH_EXAMPLES',
                ucd,
            }, flow);
            output.push(res);
        }
        return output;
    }
    async execMonkeyTest(ucd, input) {
        const inputFiller = (uc) => {
            uc.fill(input);
        };
        // biome-ignore lint/suspicious/noExplicitAny: can be anything
        const { out } = await this.execUC({
            // TODO : Pass the appropriate one so we test the real flow and not the auth
            auth: FAKE_USER_ADMIN,
            authName: 'ADMIN',
            inputFiller,
            inputFillerName: 'ANY_FIELD_AS_ANYTHING',
            ucd,
        });
        return out;
    }
    async execUC(input, flow) {
        const { out } = await this.ucExecutor.exec({
            ...input,
            appManifest: this.ctx.appManifest,
        });
        let name = input.ucd.metadata.name;
        let sideEffects = await this.configurator.sideEffects(this.ctx);
        if (flow) {
            name = `${flow.name} > ${name}`;
            // For regular uc tests, side effects are cleared between each execution
            // But it's not the case for a flow, thus each flow uc test shares the same side effects ref
            // To have the side effects at each stage, we take a snapshot (to be improved as this is not performant at all)
            if (sideEffects) {
                const snapshot = JSON.parse(JSON.stringify(Array.from(sideEffects.entries())));
                sideEffects = new Map(snapshot);
            }
        }
        if (sideEffects) {
            out.sideEffects = sideEffects;
        }
        const res = {
            name,
            out,
        };
        this.testResults.push(res);
        this.testSummary.counts[out.status] += 1;
        return res;
    }
    async finalize() {
        await this.serverManager.stop();
        const { appPath } = this.ctx;
        if (this.ucDefSourcesCheckerOutput) {
            await this.appDocsEmitter.exec({
                appPath,
                ucDefSourcesCheckerOutput: this.ucDefSourcesCheckerOutput,
            });
        }
        await this.simpleHTMLAppTestReportEmitter.exec({
            appPath,
            testResults: this.testResults,
            testSummary: this.testSummary,
        });
    }
    getCtx() {
        return this.ctx;
    }
    getUCD(ucName) {
        const ucd = this.ucds.get(ucName);
        if (!ucd) {
            throw new Error(ERR_UCD_NOT_FOUND(ucName));
        }
        return ucd;
    }
    async init({ appPath, configurator, serverClientSettings, srcImporter, }) {
        this.configurator = configurator;
        this.safeSrcImporter = (path) => Promise.race([
            // We can cast because it fails or looses the race.
            awaitForSrcImport(path),
            srcImporter(path),
        ]);
        const { ctx } = await this.appTesterCtxInitializer.exec({
            appPath,
            srcImporter: this.safeSrcImporter,
        });
        this.ctx = ctx;
        this.ctx.opts = await configurator.opts();
        await this.configurator.bindImplementations(this.ctx);
        await this.bindOtherApps();
        await this.bindI18n();
        await this.bindServerClientSettings(serverClientSettings);
        await this.configurator.seed(this.ctx);
    }
    async initForUCExec() {
        await this.initI18n();
        await this.initServer();
    }
    async bindOtherApps() {
        const { container } = this.ctx;
        const productManifest = container.get('ProductManifest');
        const appReg = [...productManifest.appReg];
        for (const { appManifest } of this.otherAppsUCDs()) {
            if (!appReg.some((a) => a.name === appManifest.name)) {
                appReg.push({ name: appManifest.name });
            }
        }
        (await container.rebind('ProductManifest')).toConstantValue({ ...productManifest, appReg });
    }
    async bindI18n() {
        const { appI18n, container } = this.ctx;
        const appLangCodes = Object.keys(appI18n);
        const coreI18n = {
            en: I18nEN,
        };
        const productI18n = {
            en: {
                ...I18nEN,
            },
        };
        for (const l of appLangCodes) {
            if (!(l in coreI18n)) {
                continue;
            }
            productI18n[l] = {
                ...productI18n[l],
                ...appI18n[l],
            };
        }
        (await container.rebind('I18n')).toConstantValue(productI18n);
    }
    async bindServerClientSettings(serverClientSettings) {
        const { container } = this.ctx;
        const opts = optsAllSet(this.ctx.opts);
        const existingSettings = container.get('Settings');
        (await container.rebind('Settings')).toConstantValue({
            ...existingSettings,
            ...serverClientSettings,
            logger_level: opts.logger_level,
        });
    }
    otherAppsUCDs() {
        const { appManifest: tested, ucdRefs } = this.ctx;
        const found = new Map();
        for (const { source } of ucdRefs) {
            const [ucdKey] = Object.keys(source);
            const ucd = ucdKey ? source[ucdKey] : undefined;
            for (const f of Object.values(ucd?.io.i?.fields ?? {})) {
                const { type } = f;
                for (const ref of [
                    type.getOptionsFromUC(),
                    type.getOptionsCheckUC(),
                ]) {
                    if (!ref?.app || ref.app.name === tested.name) {
                        continue;
                    }
                    found.set(formatFQUCName(ref.app.name, ref.ucd.metadata.name), {
                        appManifest: ref.app,
                        ucd: ref.ucd,
                    });
                }
            }
        }
        return [...found.values()];
    }
    async initI18n() {
        await this.ctx.container.get('I18nManager').init();
    }
    async initServer() {
        const ucManager = this.ctx.container.get('UCManager');
        this.serverManager.overrideUCManager(ucManager);
        this.ucExecutor.overrideUCManager(ucManager);
        await this.serverManager.init();
        for await (const { source } of this.ctx.ucdRefs) {
            const keys = Object.keys(source);
            const [ucdKey] = keys;
            if (!ucdKey) {
                continue;
            }
            const ucd = source[ucdKey];
            const uc = this.ucBuilder.exec({
                appManifest: this.ctx.appManifest,
                auth: null,
                def: ucd,
            });
            await this.serverManager.mount(uc.appManifest, ucd, ucTransportContract(uc));
        }
        for (const { appManifest, ucd } of this.otherAppsUCDs()) {
            const uc = this.ucBuilder.exec({
                appManifest,
                auth: null,
                def: ucd,
            });
            await this.serverManager.mount(appManifest, ucd, ucTransportContract(uc));
        }
        await this.serverManager.warmUp();
        await this.serverManager.start();
    }
};
AppTester = __decorate([
    injectable(),
    __param(0, inject('AppDocsEmitter')),
    __param(1, inject(AppFolderChecker)),
    __param(2, inject(AppI18nChecker)),
    __param(3, inject(AppIndexChecker)),
    __param(4, inject(AppManifestChecker)),
    __param(5, inject(AppTesterCtxInitializer)),
    __param(6, inject('ServerManager')),
    __param(7, inject(SimpleHTMLAppTestReportEmitter)),
    __param(8, inject(UCBuilder)),
    __param(9, inject(UCDefChecker)),
    __param(10, inject(UCDefSourcesChecker)),
    __param(11, inject(UCExecutor)),
    __metadata("design:paramtypes", [Object, AppFolderChecker,
        AppI18nChecker,
        AppIndexChecker,
        AppManifestChecker,
        AppTesterCtxInitializer, Object, SimpleHTMLAppTestReportEmitter,
        UCBuilder,
        UCDefChecker,
        UCDefSourcesChecker,
        UCExecutor])
], AppTester);
export { AppTester };
