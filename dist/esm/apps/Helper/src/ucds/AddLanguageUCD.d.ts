import type { AppName } from '../../../../app/index.js';
import { type UCDef, type UCInputFieldValue } from '../../../../uc/index.js';
import { type AppInput } from '../lib/io.js';
export interface AddLanguageInput extends AppInput {
    appName: UCInputFieldValue<AppName>;
    lang: UCInputFieldValue<string>;
}
export declare const AddLanguageUCD: UCDef<AddLanguageInput>;
