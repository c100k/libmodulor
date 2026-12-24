import { injectable } from 'inversify';

import {
    AnthropicLLMManager,
    type AppTesterCtx,
    FakeLLMManager,
    type LLMManager,
    MistralAILLMManager,
    OpenAILLMManager,
    OpenRouterLLMManager,
} from '../../../../dist/esm/index.js';
import { ExampleAppTesterConfigurator } from '../../../ExampleAppTesterConfigurator.js';
import { FakeGeocodingManager } from '../src/lib/geocoding/FakeGeocodingManager.js';
import type { GeocodingManager } from '../src/lib/geocoding/GeocodingManager.js';

@injectable()
export class Configurator extends ExampleAppTesterConfigurator {
    public override async bindImplementations(
        ctx: AppTesterCtx,
    ): Promise<void> {
        await super.bindImplementations(ctx);

        const { container } = ctx;

        container
            .bind<GeocodingManager>('GeocodingManager')
            .to(FakeGeocodingManager);
        container.bind<LLMManager>(AnthropicLLMManager).to(FakeLLMManager);
        container.bind<LLMManager>(MistralAILLMManager).to(FakeLLMManager);
        container.bind<LLMManager>(OpenAILLMManager).to(FakeLLMManager);
        container.bind<LLMManager>(OpenRouterLLMManager).to(FakeLLMManager);
    }
}
