import type { ApiKey } from '../../dt/index.js';
import type { HTTPAPICaller } from '../HTTPAPICaller.js';
import type { LLMManager, LLMManagerSendOpts, LLMManagerSendReq, LLMManagerSendRes } from '../LLMManager.js';
import type { Configurable, Settings, SettingsManager } from '../SettingsManager.js';
export interface AnthropicLLMManagerSettings extends Settings {
    ant_api_key: ApiKey;
}
type S = AnthropicLLMManagerSettings;
export declare class AnthropicLLMManager implements Configurable<S>, LLMManager {
    private httpAPICaller;
    private settingsManager;
    private static BASE_URL;
    private static VERSION;
    constructor(httpAPICaller: HTTPAPICaller, settingsManager: SettingsManager<S>);
    s(): AnthropicLLMManagerSettings;
    send(req: LLMManagerSendReq, opts?: LLMManagerSendOpts): Promise<LLMManagerSendRes>;
    private toFinishReason;
    private toReq;
    private toRes;
}
export {};
