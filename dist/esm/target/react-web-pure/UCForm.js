import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState, } from 'react';
import { UCExecRes } from '../../uc/index.js';
import { ucFormFieldKey, ucFormIsDependency, } from '../lib/react/form.js';
import { useStyleContext } from '../lib/react/StyleContextProvider.js';
import { UCFormField } from './UCFormField.js';
import { UCFormSubmitControl } from './UCFormSubmitControl.js';
export function UCForm({ clearAfterExec, disabled, execState, onSubmit: onSubmitBase, uc, }) {
    const { form } = useStyleContext();
    // Re-renders only when a field others depend on changes (see io.i.dependencies)
    const [, setDependenciesVersion] = useState(0);
    const onDependencyChange = () => setDependenciesVersion((v) => v + 1);
    const formRef = useRef(null);
    const onSubmit = async (e) => {
        e.preventDefault();
        const res = await onSubmitBase();
        if (res === UCExecRes.SUCCEEDED && clearAfterExec) {
            formRef.current?.reset();
        }
    };
    return (_jsxs("form", { className: form?.className, onSubmit: onSubmit, ref: formRef, style: form?.style, children: [uc.inputFieldsForForm().map((f) => (_jsx(UCFormField, { disabled: disabled, execState: execState, f: f, onChange: ucFormIsDependency(uc, f)
                    ? onDependencyChange
                    : undefined, uc: uc }, ucFormFieldKey(uc, f)))), _jsx(UCFormSubmitControl, { disabled: disabled, execState: execState, uc: uc })] }));
}
