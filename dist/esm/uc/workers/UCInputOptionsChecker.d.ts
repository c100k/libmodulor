import { WordingManager } from '../../i18n/index.js';
import type { I18nManager, Worker } from '../../std/index.js';
import type { UCDefLifecycle } from '../def.js';
import type { UCInput } from '../input.js';
import type { UCOPIBase } from '../opi.js';
import type { UC } from '../UC.js';
import { UCInputOptionsLoader } from './UCInputOptionsLoader.js';
interface Input<I extends UCInput | undefined = undefined, OPI0 extends UCOPIBase | undefined = undefined, OPI1 extends UCOPIBase | undefined = undefined> {
    lifecycle: UCDefLifecycle;
    uc: UC<I, OPI0, OPI1>;
}
export declare class UCInputOptionsChecker implements Worker<Input, Promise<void>> {
    private i18nManager;
    private ucInputOptionsLoader;
    private wordingManager;
    constructor(i18nManager: I18nManager, ucInputOptionsLoader: UCInputOptionsLoader, wordingManager: WordingManager);
    exec<I extends UCInput | undefined = undefined, OPI0 extends UCOPIBase | undefined = undefined, OPI1 extends UCOPIBase | undefined = undefined>({ lifecycle, uc }: Input<I, OPI0, OPI1>): Promise<void>;
}
export {};
