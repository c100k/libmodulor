import {
    type FSAuthDataStoreSettings,
    type ServerClientManagerSettings,
    TARGET_DEFAULT_SERVER_CLIENT_MANAGER_SETTINGS,
} from '../../../../../dist/esm/index.js';

export type S = FSAuthDataStoreSettings & ServerClientManagerSettings;

export const settings: S = {
    ...TARGET_DEFAULT_SERVER_CLIENT_MANAGER_SETTINGS,
    fs_auth_data_store_file_path: 'tmp/credentials',
};
