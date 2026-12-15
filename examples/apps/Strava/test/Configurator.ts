import {
    type AppTesterConfiguratorAuthSettersConfig,
    type AppTesterConfiguratorInputFillers,
    type AppTesterConfiguratorSideEffects,
    type AppTesterCtx,
    allWithExamplesAnd,
    type DefaultUCAuthSetter,
    FAKE_USER_ADMIN,
    inputFillersForUC,
    TUUID,
    UC,
    type UCManager,
} from '../../../../dist/esm/index.js';
import { ExampleAppTesterConfigurator } from '../../../ExampleAppTesterConfigurator.js';
import {
    CreateAlbumUCD,
    Manifest as SpotifyManifest,
} from '../../Spotify/index.js';
import type { ActivityProcessor } from '../src/lib/ActivityProcessor.js';
import { FakeActivityProcessor } from '../src/lib/FakeActivityProcessor.js';
import type { ActivityType } from '../src/lib/TActivityType.js';
import { CreateActivityUCD } from '../src/ucds/CreateActivityUCD.js';

export class Configurator extends ExampleAppTesterConfigurator {
    public override async authSettersConfig(): Promise<
        AppTesterConfiguratorAuthSettersConfig | undefined
    > {
        return {
            add: {
                VIEWER: {
                    ...FAKE_USER_ADMIN,
                    role: 'viewer',
                },
            },
            exclude: new Set<DefaultUCAuthSetter>().add('ADMIN').add('REGULAR'),
        };
    }

    public override async bindImplementations(
        ctx: AppTesterCtx,
    ): Promise<void> {
        await super.bindImplementations(ctx);

        const { container } = ctx;

        container
            .bind<ActivityProcessor>('ActivityProcessor')
            .to(FakeActivityProcessor)
            .inSingletonScope();
    }

    public override async clearExecution(ctx: AppTesterCtx): Promise<void> {
        await super.clearExecution(ctx);
        await this.seedAlbum(ctx);
    }

    public override async inputFillers(): Promise<
        AppTesterConfiguratorInputFillers | undefined
    > {
        return new Map([
            inputFillersForUC(CreateActivityUCD, {
                ALL_CORRECT_BUT_BAD_TITLE: allWithExamplesAnd({
                    title: 'toto',
                }),
                // TODO : Find a way to automatically test this for types having a FORMAT or OPTIONS
                ALL_CORRECT_BUT_BAD_TYPE: allWithExamplesAnd({
                    type: 'toto' as ActivityType,
                }),
                ALL_CORRECT_BUT_UNKNOWN_ALBUM: allWithExamplesAnd({
                    soundtrackAlbumId: '0b5e2a4c-3f1d-4e6a-9b7c-8d9e0f1a2b3c',
                }),
            }),
        ]);
    }

    public override async seed(ctx: AppTesterCtx): Promise<void> {
        await super.seed(ctx);
        await this.seedAlbum(ctx);
    }

    public override async sideEffects(
        ctx: AppTesterCtx,
    ): Promise<AppTesterConfiguratorSideEffects | undefined> {
        await super.sideEffects(ctx);

        const { container } = ctx;

        const activitiesDispatched = await container
            .get<ActivityProcessor>('ActivityProcessor')
            .sideEffects();

        return new Map([['acitivtiesDispatched', activitiesDispatched]]);
    }

    private async seedAlbum(ctx: AppTesterCtx): Promise<void> {
        const uc = new UC(SpotifyManifest, CreateAlbumUCD, FAKE_USER_ADMIN);
        uc.fill({ name: 'Random Access Memories' });

        await ctx.container
            .get<UCManager>('UCManager')
            .persist(uc, null, { aggregateId: new TUUID().example() });
    }
}
