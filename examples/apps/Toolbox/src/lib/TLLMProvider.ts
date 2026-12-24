import { type TName, TString } from '../../../../../dist/esm/index.js';

export type LLMProvider = 'Anthropic' | 'MistralAI' | 'OpenAI';

export const LLM_PROVIDER_FLAGS: Record<LLMProvider, string> = {
    Anthropic: '🇺🇸',
    MistralAI: '🇫🇷',
    OpenAI: '🇺🇸',
};

export class TLLMProvider extends TString<LLMProvider> {
    constructor() {
        super();
        this.setOptions([
            {
                label: `${LLM_PROVIDER_FLAGS.MistralAI} Mistral AI`,
                value: 'MistralAI',
            },
            {
                label: `${LLM_PROVIDER_FLAGS.Anthropic} Anthropic`,
                value: 'Anthropic',
            },
            { label: `${LLM_PROVIDER_FLAGS.OpenAI} OpenAI`, value: 'OpenAI' },
        ]);
    }

    public override tName(): TName {
        return 'LLMProvider';
    }

    public override example(): LLMProvider {
        return 'MistralAI';
    }
}
