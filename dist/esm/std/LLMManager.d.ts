import type { ApiKey, FreeTextLong } from '../dt/index.js';
import type { StreamConfig } from '../utils/index.js';
export type LLMManagerMaxTokens = number;
export type LLMManagerModel = string;
export type LLMManagerTemperature = number;
export interface LLMManagerSendOpts {
    /**
     * Allow calling the provider directly from a browser, for the providers requiring an explicit opt-in (e.g. Anthropic).
     * Beware : the API key is exposed to the user. Use it only when they provide their own.
     *
     * @defaultValue false
     */
    allowBrowser?: boolean;
    /**
     * By default, each implementation reads the auth from the settings.
     * If provided here, it takes precedence over the settings value.
     */
    auth?: {
        apiKey?: ApiKey;
    };
    /**
     * Maximum number of tokens to generate.
     * If not provided, the provider's default applies, or `STD_DEFAULT_LLM_MANAGER_MAX_TOKENS` when the provider requires a value.
     */
    maxTokens?: LLMManagerMaxTokens;
    /**
     * Callbacks used when `stream` is `true`
     */
    stream?: StreamConfig<LLMManagerSendRes>;
}
export interface LLMManagerSendReq {
    messages: {
        content: FreeTextLong;
        /**
         * In the case of OpenAI :
         * > With o1 models and newer, developer messages replace the previous system messages
         */
        role: 'assistant' | 'developer' | 'system' | 'user';
    }[];
    model: LLMManagerModel;
    stream?: boolean | undefined;
    temperature?: LLMManagerTemperature | undefined;
}
export interface LLMManagerSendRes {
    choices: {
        /**
         * Result chunk when stream is enabled
         */
        delta?: {
            content: string;
        };
        finish_reason: 'content_filter' | 'length' | 'stop' | 'tool_calls' | null;
        /**
         * Full result stream is not enabled
         */
        message?: {
            content: string;
        };
    }[];
}
export interface LLMManager {
    send(req: LLMManagerSendReq, opts?: LLMManagerSendOpts): Promise<LLMManagerSendRes>;
}
