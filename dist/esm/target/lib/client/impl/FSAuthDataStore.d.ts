import type { FilePath, JWT } from '../../../../dt/index.js';
import type { FSManager, Settings, SettingsManager } from '../../../../std/index.js';
import type { AuthDataStore } from '../AuthDataStore.js';
export interface FSAuthDataStoreSettings extends Settings {
    fs_auth_data_store_file_path: FilePath;
}
type S = FSAuthDataStoreSettings;
/**
 * Stores the JWT in a plain file, so it survives between processes (e.g. successive CLI commands)
 *
 * UNSAFE : the token is written in clear on disk.
 * Any process running as the same user can read it and act on behalf of the user until it expires.
 * It can also end up in backups, synced folders or a dotfiles repository.
 * The file is restricted to its owner (0600), which only protects it from the other users of the machine.
 *
 * For anything else than local development, implement `AuthDataStore` on top of the OS keychain
 * (e.g. macOS Keychain, Windows Credential Manager, libsecret) and bind it instead.
 */
export declare class FSAuthDataStore implements AuthDataStore {
    private fsManager;
    private settingsManager;
    private static FILE_MODE;
    constructor(fsManager: FSManager, settingsManager: SettingsManager<S>);
    s(): S;
    get(): Promise<JWT | null>;
    set(jwt: JWT | null): Promise<void>;
}
export {};
