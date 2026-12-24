import { type TName, TString } from '../../../../../dist/esm/index.js';

export type LLMProviderModel = string;

export class TLLMProviderModel extends TString<LLMProviderModel> {
    public override tName(): TName {
        return 'LLMProviderModel';
    }

    public override example(): LLMProviderModel {
        return 'mistral-small-latest';
    }
}
