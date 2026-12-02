import type { AppName } from '../../../../app/index.js';
import type { ProductName } from '../../../../product/index.js';
import { type UCDef, type UCInputFieldValue } from '../../../../uc/index.js';
import { type AppInput, type ProductInput } from '../lib/io.js';
export interface RegisterAppInput extends AppInput, ProductInput {
    appName: UCInputFieldValue<AppName>;
    productName: UCInputFieldValue<ProductName>;
}
export declare const RegisterAppUCD: UCDef<RegisterAppInput>;
