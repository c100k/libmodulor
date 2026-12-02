import type { AppName } from '../../../../app/index.js';
import { type UCDef, type UCInputFieldValue, type UCName } from '../../../../uc/index.js';
import { type AppInput } from '../lib/io.js';
export interface RenameUCInput extends AppInput {
    appName: UCInputFieldValue<AppName>;
    newUCName: UCInputFieldValue<UCName>;
    ucName: UCInputFieldValue<UCName>;
}
export declare const RenameUCUCD: UCDef<RenameUCInput>;
