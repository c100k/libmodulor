import { Container } from 'inversify';

import {
    type AuthDataStore,
    bindCommon,
    bindProduct,
    CONTAINER_OPTS,
    FSAuthDataStore,
    type JWTManager,
    MixedServerClientManager,
    type ServerClientManager,
    type ShellCommandExecutor,
    updateSettings,
} from '../../../../../dist/esm/index.js';
import {
    bindNodeCLI,
    bindNodeCore,
    NodeSpawnShellCommandExecutor,
} from '../../../../../dist/esm/index.node.js';
import { JoseJWTManager } from '../../../../../dist/esm/index.std-jwt-manager-jose.js';
import { I18n } from '../../i18n.js';
import { Manifest } from '../../manifest.js';
import { type S, settings } from './settings.js';

const container = new Container(CONTAINER_OPTS);

bindCommon(container);
updateSettings<S>(container, settings);
bindNodeCore(container);
bindNodeCLI(container);
bindProduct(container, Manifest, I18n);

(await container.rebind<ShellCommandExecutor>('ShellCommandExecutor')).to(
    NodeSpawnShellCommandExecutor,
);

container
    .bind<AuthDataStore>('AuthDataStore')
    .to(FSAuthDataStore)
    .inSingletonScope();
container.bind<JWTManager>('JWTManager').to(JoseJWTManager);
container
    .rebindSync<ServerClientManager>('ServerClientManager')
    .to(MixedServerClientManager);

export default container;
