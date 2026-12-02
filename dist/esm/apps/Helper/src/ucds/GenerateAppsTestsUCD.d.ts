import { type HostPort, type UIntDuration } from '../../../../dt/index.js';
import { type UCDef, type UCInputFieldValue } from '../../../../uc/index.js';
import { type AppInput } from '../lib/io.js';
export interface GenerateAppsTestsInput extends AppInput {
    monkeyTestingTimeoutInMs: UCInputFieldValue<UIntDuration>;
    serverPortRangeStart: UCInputFieldValue<HostPort>;
}
export declare const GenerateAppsTestsUCD: UCDef<GenerateAppsTestsInput>;
