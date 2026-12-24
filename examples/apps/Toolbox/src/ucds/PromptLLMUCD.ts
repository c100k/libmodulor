import { inject, injectable } from 'inversify';

import {
    AnthropicLLMManager,
    type ApiKey,
    buildSingleItemOutput,
    type CryptoManager,
    EverybodyUCPolicy,
    type FreeTextLong,
    type LLMManager,
    MistralAILLMManager,
    OpenAILLMManager,
    OpenRouterLLMManager,
    TApiKey,
    TFreeTextLong,
    type TransportType,
    TTransportType,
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
import { ListLLMModelsUCD } from './ListLLMModelsUCD.js';

export interface PromptLLMInput extends UCInput {
    apiKey: UCInputFieldValue<ApiKey>;
    modelName: UCInputFieldValue<LLMProviderModel>;
    prompt: UCInputFieldValue<FreeTextLong>;
    provider: UCInputFieldValue<LLMProvider>;
    transportType: UCInputFieldValue<TransportType>;
}

export interface PromptLLMOPI0 extends UCOPIBase {
    res: FreeTextLong;
}

@injectable()
class PromptLLMClientMain implements UCMain<PromptLLMInput, PromptLLMOPI0> {
    constructor(
        @inject(AnthropicLLMManager) private anthropic: LLMManager,
        @inject('CryptoManager') private cryptoManager: CryptoManager,
        @inject(MistralAILLMManager) private mistralAI: LLMManager,
        @inject(OpenAILLMManager) private openAI: LLMManager,
        @inject(OpenRouterLLMManager) private openRouter: LLMManager,
    ) {}

    public async exec({
        opts,
        uc,
    }: UCMainInput<PromptLLMInput, PromptLLMOPI0>): Promise<
        UCOutput<PromptLLMOPI0>
    > {
        const apiKey = uc.reqVal0('apiKey');
        const modelName = uc.reqVal0('modelName');
        const prompt = uc.reqVal0('prompt');
        const provider = uc.reqVal0('provider');
        const transportType = uc.reqVal0('transportType');

        // We don't destructure `choices` because it can be undefined if `stream` is `true`.
        const response = await this.llmManager(provider).send(
            {
                messages: [
                    {
                        content:
                            'Answer only quick questions about Sports in general. Discard any other request.',
                        role: 'system',
                    },
                    {
                        content: prompt,
                        role: 'user',
                    },
                ],
                model: modelName,
                stream: transportType === 'stream',
            },
            {
                allowBrowser: true,
                auth: {
                    apiKey,
                },
                stream: {
                    onClose: async () => opts?.stream?.onClose(),
                    onData: async (chunk) => {
                        opts?.stream?.onData?.(
                            buildSingleItemOutput({
                                id: this.cryptoManager.randomUUID(),
                                res: chunk.choices[0]?.delta?.content ?? '',
                            }),
                        );
                    },
                    onDone: async () => {
                        opts?.stream?.onDone();
                    },
                },
            },
        );

        let res = '';
        switch (transportType) {
            case 'standard':
                res = response.choices[0]?.message?.content ?? '';
                break;
            case 'stream':
                res = '<streamed>';
                break;
            default:
                transportType satisfies never;
        }

        const id = this.cryptoManager.randomUUID();

        return new UCOutputBuilder<PromptLLMOPI0>()
            .add({
                id,
                res,
            })
            .get();
    }

    private llmManager(provider: LLMProvider): LLMManager {
        switch (provider) {
            case 'Anthropic':
                return this.anthropic;
            case 'MistralAI':
                return this.mistralAI;
            case 'OpenAI':
                return this.openAI;
            case 'OpenRouter':
                return this.openRouter;
        }
    }
}

export const PromptLLMUCD: UCDef<PromptLLMInput, PromptLLMOPI0> = {
    io: {
        i: {
            dependencies: {
                modelName: ['provider'],
            },
            fields: {
                apiKey: {
                    type: new TApiKey(),
                },
                modelName: {
                    type: new TLLMProviderModel().setOptions([], {
                        fromUC: {
                            map: (m) => ({
                                label: `${m.flag} ${m.name}`,
                                value: m.name,
                            }),
                            ucd: ListLLMModelsUCD,
                        },
                    }),
                },
                prompt: {
                    type: new TFreeTextLong()
                        .setExamples([
                            'Who won the FIFA World Cup in 1998 and 2018 ?',
                        ])
                        .setInitialValue(
                            'Who won the FIFA World Cup in 1998 and 2018 ?',
                        ),
                },
                provider: {
                    type: new TLLMProvider(),
                },
                transportType: {
                    type: new TTransportType().setInitialValue('standard'),
                },
            },
            order: [
                'provider',
                'modelName',
                'apiKey',
                'prompt',
                'transportType',
            ],
        },
        o: {
            parts: {
                _0: {
                    fields: {
                        res: {
                            type: new TFreeTextLong(),
                        },
                    },
                },
            },
        },
    },
    lifecycle: {
        client: {
            main: PromptLLMClientMain,
            policy: EverybodyUCPolicy,
        },
    },
    metadata: Manifest.ucReg.PromptLLM,
};
