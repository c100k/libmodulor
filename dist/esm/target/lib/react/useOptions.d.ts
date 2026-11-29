import type { DataType, Option } from '../../../dt/index.js';
import { type UC, type UCInputField } from '../../../uc/index.js';
export interface UseOptionsOpts {
    onCleared?: () => void;
    uc?: UC<any, any, any> | undefined;
}
export interface UseOptionsRes<T> {
    err: Error | null;
    loading: boolean;
    options: Option<T>[] | undefined;
}
export declare function useOptions<T extends DataType>(f: UCInputField<T>, { onCleared, uc }?: UseOptionsOpts): UseOptionsRes<T>;
