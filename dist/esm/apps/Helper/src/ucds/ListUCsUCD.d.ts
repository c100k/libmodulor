import type { AppName } from '../../../../app/index.js';
import { type UCDef, type UCInputFieldValue, type UCOPIBase } from '../../../../uc/index.js';
import { type AppInput } from '../lib/io.js';
export interface ListUCsInput extends AppInput {
    appName: UCInputFieldValue<AppName>;
}
export interface ListUCsOPI0 extends UCOPIBase {
    action: string;
    clientPolicy: string;
    icon: string;
    input: string;
    lifecycle: string;
    name: string;
    output: string;
    sensitive: boolean;
    serverPolicy: string | null;
}
export declare const ListUCsUCD: UCDef<ListUCsInput, ListUCsOPI0>;
