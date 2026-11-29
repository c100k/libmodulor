import { ucifDependenciesValues, } from '../../../uc/index.js';
import { isBlank } from '../../../utils/index.js';
export const UC_FORM_FIELD_ELEMENTS = [
    'control',
    'desc',
    'err',
    'help',
    'label',
];
export function validateFormField(i18nManager, f) {
    if (isBlank(f.getValue())) {
        return null;
    }
    const validation = f.validate();
    const violation = validation.get();
    if (violation) {
        const [key, expected] = violation;
        return i18nManager.t(key, { vars: { expected } });
    }
    return null;
}
/**
 * Changes when the values of the fields `f` depends on change, so that it remounts (e.g. to reload its options)
 */
export function ucFormFieldKey(
// biome-ignore lint/suspicious/noExplicitAny: can be any use case
uc, f) {
    const values = ucifDependenciesValues(uc, f);
    if (Object.keys(values).length === 0) {
        return f.key;
    }
    return `${f.key}-${JSON.stringify(values)}`;
}
export function ucFormIsDependency(
// biome-ignore lint/suspicious/noExplicitAny: can be any use case
uc, f) {
    const dependencies = uc.def.io.i?.dependencies ?? {};
    return Object.values(dependencies).some((keys) => keys?.includes(f.key));
}
