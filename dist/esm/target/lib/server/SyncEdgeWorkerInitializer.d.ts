import type { AppUCsLoaderOutput } from '../../../app/index.js';
import { type EnvironmentManager, type I18nManager, type JobManager, type Logger, type Settings, type Worker } from '../../../std/index.js';
import type { ServerManager } from './ServerManager.js';
type Input = {
    autoMountUCs?: boolean;
    ucs: AppUCsLoaderOutput;
};
export declare class SyncEdgeWorkerInitializer implements Worker<Input, void> {
    private environmentManager;
    private i18nManager;
    private jobManager;
    private logger;
    private serverManager;
    private settings;
    constructor(environmentManager: EnvironmentManager, i18nManager: I18nManager, jobManager: JobManager, logger: Logger, serverManager: ServerManager, settings: Settings);
    exec({ autoMountUCs, ucs }: Input): void;
    private mountUC;
}
export {};
