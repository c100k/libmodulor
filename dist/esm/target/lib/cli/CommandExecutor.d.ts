import { type SemVerVersion } from '../../../dt/index.js';
import { WordingManager } from '../../../i18n/index.js';
import { type FileMetadataManager, type FSManager, type I18nManager, type JWTManager, type PromptManager, type Worker } from '../../../std/index.js';
import { type UC, type UCInput, type UCManager, type UCOPIBase } from '../../../uc/index.js';
import type { AuthDataStore } from '../client/AuthDataStore.js';
import { OSC7501Reporter } from './OSC7501Reporter.js';
interface Input<I extends UCInput | undefined = undefined, OPI0 extends UCOPIBase | undefined = undefined, OPI1 extends UCOPIBase | undefined = undefined> {
    uc: UC<I, OPI0, OPI1>;
}
export declare class CommandExecutor implements Worker<Input, Promise<void>> {
    private authDataStore;
    private fsManager;
    private fileMetadataManager;
    private i18nManager;
    private jwtManager;
    private osc7501Reporter;
    private promptManager;
    private ucManager;
    private wordingManager;
    private static DEFAULT_VERSION;
    private static VERSION_FILE_NAME;
    private static VERSION_FETCH_MAX_TRIES;
    private static VERSION_FETCH_START_PATH;
    constructor(authDataStore: AuthDataStore | undefined, fsManager: FSManager, fileMetadataManager: FileMetadataManager, i18nManager: I18nManager, jwtManager: JWTManager | undefined, osc7501Reporter: OSC7501Reporter, promptManager: PromptManager, ucManager: UCManager, wordingManager: WordingManager);
    exec<I extends UCInput | undefined = undefined, OPI0 extends UCOPIBase | undefined = undefined, OPI1 extends UCOPIBase | undefined = undefined>({ uc }: Input<I, OPI0, OPI1>): Promise<void>;
    fieldsForFlags(uc: UC): ReturnType<UC['inputFieldsInsensitive']>;
    version(): Promise<SemVerVersion>;
    private applySideEffects;
    private auth;
    private formatFilePathToFile;
    private formatUCInput;
    private promptForSensitiveFields;
}
export {};
