import { useEffect, useMemo, useState } from 'react';
import { UCInputOptionsLoader, } from '../../../uc/index.js';
import { isBlank } from '../../../utils/index.js';
import { useDIContext } from './DIContextProvider.js';
export function useOptions(f, { onCleared, uc } = {}) {
    const { container, wordingManager } = useDIContext();
    const { type } = f.def;
    const isFromUC = type.hasOptionsFromUC();
    const [err, setErr] = useState(null);
    const [loading, setLoading] = useState(isFromUC);
    const [options, setOptions] = useState(isFromUC ? undefined : type.getOptions());
    useEffect(() => {
        if (!isFromUC) {
            setOptions(type.getOptions());
            return;
        }
        let cancelled = false;
        setErr(null);
        setLoading(true);
        (async () => {
            try {
                const res = await container
                    .get(UCInputOptionsLoader)
                    .exec({ f, lifecycle: 'client', uc });
                if (cancelled) {
                    return;
                }
                setOptions(res);
                const value = f.getValue();
                if (type.hasStrictOptions() && !isBlank(value)) {
                    const values = Array.isArray(value) ? value : [value];
                    const allowed = (res ?? []).map((o) => o.value);
                    if (!values.every((v) => allowed.includes(v))) {
                        f.clear();
                        onCleared?.();
                    }
                }
            }
            catch (e) {
                if (!cancelled) {
                    setErr(e);
                }
            }
            finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [container, f, isFromUC, type, uc]);
    const translated = useMemo(() => options?.map((o) => ({
        ...o,
        label: wordingManager.dtOption(type, o),
    })), [options, type, wordingManager]);
    return { err, loading, options: translated };
}
