import type { ApiKey } from '../../dt/index.js';
import type { HTTPAPICaller } from '../HTTPAPICaller.js';
import type { LLMManager, LLMManagerSendOpts, LLMManagerSendReq, LLMManagerSendRes } from '../LLMManager.js';
import type { Configurable, Settings, SettingsManager } from '../SettingsManager.js';
export interface OpenRouterLLMManagerSettings extends Settings {
    opr_api_key: ApiKey;
}
type S = OpenRouterLLMManagerSettings;
export declare class OpenRouterLLMManager implements Configurable<S>, LLMManager {
    private httpAPICaller;
    private settingsManager;
    private static BASE_URL;
    constructor(httpAPICaller: HTTPAPICaller, settingsManager: SettingsManager<S>);
    s(): OpenRouterLLMManagerSettings;
    send(req: LLMManagerSendReq, opts?: LLMManagerSendOpts): Promise<LLMManagerSendRes>;
}
export {};
