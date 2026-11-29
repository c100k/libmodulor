import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { View } from 'react-native';
import { ucFormFieldKey, ucFormIsDependency, } from '../lib/react/form.js';
import { useStyleContext } from '../lib/react/StyleContextProvider.js';
import { UCFormField } from './UCFormField.js';
import { UCFormSubmitControl } from './UCFormSubmitControl.js';
export function UCForm({ disabled, execState, onSubmit, uc, }) {
    const { form } = useStyleContext();
    // Re-renders only when a field others depend on changes (see io.i.dependencies)
    const [, setDependenciesVersion] = useState(0);
    const onDependencyChange = () => setDependenciesVersion((v) => v + 1);
    const onPress = async () => {
        await onSubmit();
    };
    return (_jsxs(View, { style: form?.style, children: [uc.inputFieldsForForm().map((f) => (_jsx(UCFormField, { disabled: disabled, execState: execState, f: f, onChange: ucFormIsDependency(uc, f)
                    ? onDependencyChange
                    : undefined, uc: uc }, ucFormFieldKey(uc, f)))), _jsx(UCFormSubmitControl, { disabled: disabled, execState: execState, onPress: onPress, uc: uc })] }));
}
