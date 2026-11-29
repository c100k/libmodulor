import type { ReactElement } from 'react';
import type { DataType, ErrorMessage } from '../../../dt/index.js';
import type { I18nManager } from '../../../std/index.js';
import { type UC, type UCInput, type UCInputField, type UCOPIBase } from '../../../uc/index.js';
import type { UCPanelCtx, UCPanelOnSubmit, UCPanelState } from './panel.js';
export type UCFormFieldControlOnChange = () => void;
export type UCFormFieldControlProps<T extends DataType> = UCPanelState & {
    errMsg?: ErrorMessage | null;
    f: UCInputField<T>;
    onChange: UCFormFieldControlOnChange;
    uc?: UC<any, any, any> | undefined;
};
export interface UCFormFieldDescProps<T extends DataType> {
    f: UCInputField<T>;
}
export interface UCFormFieldErrProps {
    errMsg?: ErrorMessage | null;
}
export interface UCFormFieldLabelProps<T extends DataType> {
    f: UCInputField<T>;
}
export declare const UC_FORM_FIELD_ELEMENTS: readonly ["control", "desc", "err", "help", "label"];
export type UCFormFieldElement = (typeof UC_FORM_FIELD_ELEMENTS)[number];
export type UCFormFieldProps<T extends DataType> = Omit<UCFormFieldControlProps<T>, 'onChange'> & {
    onChange?: UCFormFieldControlOnChange | undefined;
    only?: UCFormFieldElement[];
};
export type UCFormProps<I extends UCInput | undefined = undefined, OPI0 extends UCOPIBase | undefined = undefined, OPI1 extends UCOPIBase | undefined = undefined> = UCPanelCtx<I, OPI0, OPI1> & {
    onSubmit: UCPanelOnSubmit;
};
export type UCFormSubmitControlProps<I extends UCInput | undefined = undefined, OPI0 extends UCOPIBase | undefined = undefined, OPI1 extends UCOPIBase | undefined = undefined> = UCPanelCtx<I, OPI0, OPI1> & {
    onPress?: () => Promise<void>;
};
export type RenderUCForm<I extends UCInput | undefined = undefined, OPI0 extends UCOPIBase | undefined = undefined, OPI1 extends UCOPIBase | undefined = undefined> = (props: UCFormProps<I, OPI0, OPI1>) => ReactElement;
export declare function validateFormField<T extends DataType = DataType>(i18nManager: I18nManager, f: UCInputField<T>): ErrorMessage | null;
/**
 * Changes when the values of the fields `f` depends on change, so that it remounts (e.g. to reload its options)
 */
export declare function ucFormFieldKey<T extends DataType>(uc: UC<any, any, any>, f: UCInputField<T>): string;
export declare function ucFormIsDependency<T extends DataType>(uc: UC<any, any, any>, f: UCInputField<T>): boolean;
