import { type TName, TString } from '../../../../../dist/esm/index.js';

export type LLMProvider = 'Anthropic' | 'MistralAI' | 'OpenAI' | 'OpenRouter';

export class TLLMProvider extends TString<LLMProvider> {
    constructor() {
        super();
        this.setOptions([
            { label: '🇫🇷 Mistral AI', value: 'MistralAI' },
            { label: '🇺🇸 Anthropic', value: 'Anthropic' },
            { label: '🇺🇸 OpenAI', value: 'OpenAI' },
            { label: '🇺🇸 OpenRouter', value: 'OpenRouter' },
        ]);
    }

    public override tName(): TName {
        return 'LLMProvider';
    }

    public override example(): LLMProvider {
        return 'MistralAI';
    }
}
