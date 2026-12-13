import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import { useDIContext } from './DIContextProvider.js';
export function UCOutputFieldValueFragment({ f, value }) {
    const { wordingManager } = useDIContext();
    const { def: { type }, } = f;
    type.assign(value);
    return (_jsx(_Fragment, { children: typeof value === 'boolean' || type.getOptions()
            ? wordingManager.dt(type).label
            : type.fmt() }));
}
