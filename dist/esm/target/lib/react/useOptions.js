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
                const loader = container.get(UCInputOptionsLoader);
                const res = await loader.exec({ f, lifecycle: 'client', uc });
                if (cancelled) {
                    return;
                }
                const value = f.getValue();
                const values = isBlank(value)
                    ? []
                    : (Array.isArray(value) ? value : [value]);
                const loaded = (res ?? []).map((o) => o.value);
                const missing = values.filter((v) => !loaded.includes(v));
                const checked = missing.length > 0
                    ? await loader.check({
                        f,
                        lifecycle: 'client',
                        uc,
                        values: missing,
                    })
                    : null;
                if (cancelled) {
                    return;
                }
                setOptions(checked && checked.length > 0
                    ? [...(res ?? []), ...checked]
                    : res);
                const found = checked?.length ?? 0;
                if (type.hasStrictOptions() && found < missing.length) {
                    f.clear();
                    onCleared?.();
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
