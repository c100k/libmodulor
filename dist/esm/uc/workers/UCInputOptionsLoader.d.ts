import { type Factory } from 'inversify';
import type { DataType, Option } from '../../dt/index.js';
import type { Worker } from '../../std/index.js';
import type { UCDefLifecycle } from '../def.js';
import type { UCManager } from '../manager.js';
import { UC } from '../UC.js';
import type { UCInputField } from '../UCInputField.js';
interface Input<T extends DataType> {
    f: UCInputField<T>;
    lifecycle: UCDefLifecycle;
    uc?: UC<any, any, any> | undefined;
}
type Output<T> = Option<T>[] | undefined;
interface CheckInput<T extends DataType> extends Input<T> {
    values: T[];
}
export declare function ucifDependenciesValues<T extends DataType>(uc: UC<any, any, any>, f: UCInputField<T>): Record<string, unknown>;
export declare class UCInputOptionsLoader implements Worker<Input<DataType>, Promise<Output<DataType>>> {
    private ucManagerFactory;
    constructor(ucManagerFactory: Factory<UCManager>);
    exec<T extends DataType>({ f, lifecycle, uc, }: Input<T>): Promise<Output<T>>;
    check<T extends DataType>({ f, lifecycle, uc, values, }: CheckInput<T>): Promise<Option<T>[] | null>;
    private execute;
}
export {};
