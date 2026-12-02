import type { AppName } from '../../../../app/index.js';
import { type UCDef, type UCInputFieldValue } from '../../../../uc/index.js';
import { type AppInput } from '../lib/io.js';
export interface SetI18nInput extends AppInput {
    appName: UCInputFieldValue<AppName>;
    key: UCInputFieldValue<string>;
    lang: UCInputFieldValue<string>;
    value: UCInputFieldValue<string>;
}
export declare const SetI18nUCD: UCDef<SetI18nInput>;
