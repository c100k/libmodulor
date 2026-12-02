import { type UCDef, type UCOPIBase } from '../../../../uc/index.js';
import { type ProductInput } from '../lib/io.js';
export interface ListProductsInput extends ProductInput {
}
export interface ListProductsOPI0 extends UCOPIBase {
    apps: string[];
    name: string;
    targets: string[];
}
export declare const ListProductsUCD: UCDef<ListProductsInput, ListProductsOPI0>;
