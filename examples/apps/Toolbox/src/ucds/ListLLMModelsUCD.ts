import { inject, injectable } from 'inversify';

import {
    type CryptoManager,
    type Emoji,
    EverybodyUCPolicy,
    TEmoji,
    type UCDef,
    type UCInput,
    type UCInputFieldValue,
    type UCMain,
    type UCMainInput,
    type UCOPIBase,
    type UCOutput,
    UCOutputBuilder,
} from '../../../../../dist/esm/index.js';
import { type LLMProvider, TLLMProvider } from '../lib/TLLMProvider.js';
import {
    type LLMProviderModel,
    TLLMProviderModel,
} from '../lib/TLLMProviderModel.js';
import { Manifest } from '../manifest.js';

export interface ListLLMModelsInput extends UCInput {
    provider: UCInputFieldValue<LLMProvider>;
}

export interface ListLLMModelsOPI0 extends UCOPIBase {
    flag: Emoji;
    name: LLMProviderModel;
}

const MODELS: Record<LLMProvider, Pick<ListLLMModelsOPI0, 'flag' | 'name'>[]> =
    {
        Anthropic: [
            { flag: '🇺🇸', name: 'claude-haiku-5-5' },
            { flag: '🇺🇸', name: 'claude-sonnet-5-6' },
            { flag: '🇺🇸', name: 'claude-opus-5-6' },
        ],
        MistralAI: [
            { flag: '🇫🇷', name: 'mistral-small-latest' },
            { flag: '🇫🇷', name: 'mistral-medium-latest' },
            { flag: '🇫🇷', name: 'mistral-large-latest' },
        ],
        OpenAI: [
            { flag: '🇺🇸', name: 'gpt-6-luna' },
            { flag: '🇺🇸', name: 'gpt-6.2-sol' },
            { flag: '🇺🇸', name: 'gpt-6.3-astra' },
        ],
        OpenRouter: [
            { flag: '🌍', name: 'openrouter/free' },
            { flag: '🇺🇸', name: 'google/gemma-4-31b-it:free' },
            { flag: '🇺🇸', name: 'nvidia/nemotron-3.5-lightning:free' },
            { flag: '🇨🇳', name: 'z-ai/glm-5.3:free' },
        ],
    };

@injectable()
class ListLLMModelsClientMain
    implements UCMain<ListLLMModelsInput, ListLLMModelsOPI0>
{
    constructor(
        @inject('CryptoManager') private cryptoManager: CryptoManager,
    ) {}

    public async exec({
        uc,
    }: UCMainInput<ListLLMModelsInput, ListLLMModelsOPI0>): Promise<
        UCOutput<ListLLMModelsOPI0>
    > {
        return new UCOutputBuilder<ListLLMModelsOPI0>()
            .addAll(
                MODELS[uc.reqVal0('provider')].map((m) => ({
                    ...m,
                    id: this.cryptoManager.randomUUID(),
                })),
            )
            .get();
    }
}

export const ListLLMModelsUCD: UCDef<ListLLMModelsInput, ListLLMModelsOPI0> = {
    io: {
        i: {
            fields: {
                provider: {
                    type: new TLLMProvider(),
                },
            },
        },
        o: {
            parts: {
                _0: {
                    fields: {
                        flag: {
                            type: new TEmoji(),
                        },
                        name: {
                            type: new TLLMProviderModel(),
                        },
                    },
                },
            },
        },
    },
    lifecycle: {
        client: {
            main: ListLLMModelsClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.ListLLMModels,
};
