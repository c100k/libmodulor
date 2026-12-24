import { inject, injectable } from 'inversify';

import {
    type CryptoManager,
    EverybodyUCPolicy,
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
    name: LLMProviderModel;
    provider: LLMProvider;
}

const MODELS: Record<LLMProvider, LLMProviderModel[]> = {
    Anthropic: ['claude-haiku-5-5', 'claude-sonnet-5-6', 'claude-opus-5-6'],
    MistralAI: [
        'mistral-small-latest',
        'mistral-medium-latest',
        'mistral-large-latest',
    ],
    OpenAI: ['gpt-6-luna', 'gpt-6.2-sol', 'gpt-6.3-astra'],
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
        const provider = uc.reqVal0('provider');

        return new UCOutputBuilder<ListLLMModelsOPI0>()
            .addAll(
                MODELS[provider].map((name) => ({
                    id: this.cryptoManager.randomUUID(),
                    name,
                    provider,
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
                        name: {
                            type: new TLLMProviderModel(),
                        },
                        provider: {
                            type: new TLLMProvider(),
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
