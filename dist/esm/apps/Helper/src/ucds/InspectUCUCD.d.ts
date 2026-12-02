import type { AppName } from '../../../../app/index.js';
import { type EmbeddedObject } from '../../../../dt/index.js';
import { type UCDef, type UCInputFieldValue, type UCName, type UCOPIBase } from '../../../../uc/index.js';
import { type AppInput } from '../lib/io.js';
export interface InspectUCInput extends AppInput {
    appName: UCInputFieldValue<AppName>;
    ucName: UCInputFieldValue<UCName>;
}
export interface InspectUCOPI0 extends UCOPIBase {
    clientPolicy: string;
    clientSteps: string[];
    filePath: string;
    input: EmbeddedObject[];
    lifecycle: string;
    metadata: EmbeddedObject;
    name: string;
    output: EmbeddedObject[];
    output1: EmbeddedObject[];
    serverPolicy: string | null;
    serverSteps: string[];
}
export declare const InspectUCUCD: UCDef<InspectUCInput, InspectUCOPI0>;
