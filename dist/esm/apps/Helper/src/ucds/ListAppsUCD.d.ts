import { type UCDef, type UCOPIBase } from '../../../../uc/index.js';
import { type AppInput } from '../lib/io.js';
export interface ListAppsInput extends AppInput {
}
export interface ListAppsOPI0 extends UCOPIBase {
    languageCodes: string[];
    name: string;
    ucs: string[];
}
export declare const ListAppsUCD: UCDef<ListAppsInput, ListAppsOPI0>;
