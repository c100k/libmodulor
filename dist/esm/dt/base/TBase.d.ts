import type { AppManifest } from '../../app/index.js';
import type { IconCode } from '../../icon/index.js';
import type { AggregateInput, UCDef, UCOPIBase } from '../../uc/index.js';
import type { DataType } from '../DataType.js';
import type { Color } from '../final/TColor.js';
import type { JSONSchemaType } from '../targets/json-schema.js';
import type { ProtobufFieldType } from '../targets/protobuf.js';
import type { RNInputMode } from '../targets/rn.js';
import type { HTMLInputType } from '../targets/web.js';
import { Validation } from '../Validation.js';
type AutoCapitalizeBehavior = 'characters' | 'sentences' | 'words';
export type OptionLabel = string;
export type Option<T> = {
    imgSrc?: number;
    icon?: IconCode;
    label: OptionLabel;
    value: T;
};
export type TName = Capitalize<string>;
export type SemanticsVariant = 'danger' | 'info' | 'primary' | 'secondary' | 'success' | 'warning';
export interface SemanticsValue {
    backgroundColor?: Color;
    color?: Color;
    variant?: SemanticsVariant;
}
export type SemanticsMapping = Record<string, // corresponds to T.toString()
SemanticsValue>;
export type SemanticsPredicate<T> = (value: T) => SemanticsValue;
export interface OptionsFromUC<T, OPI0 extends UCOPIBase = any> {
    app?: AppManifest;
    map: (item: OPI0) => Option<T>;
    ucd: UCDef<any, OPI0, any>;
}
export interface OptionsCheckUC<OPI0 extends UCOPIBase = any> {
    app?: AppManifest;
    ucd: UCDef<AggregateInput, OPI0, any>;
}
export interface OptionsOpts<T = DataType, OPI0 extends UCOPIBase = any> {
    checkUC?: OptionsCheckUC<OPI0>;
    fromUC?: OptionsFromUC<T, OPI0>;
    shouldTranslateLabels?: boolean;
    strict?: boolean;
}
export type ConstraintsForHuman = Record<string, string>;
export declare abstract class TBase<T extends DataType> {
    static DEFAULT_OPTIONS: Required<Pick<OptionsOpts, 'shouldTranslateLabels' | 'strict'>>;
    protected defaultValue: T | undefined;
    protected examples: T[] | undefined;
    protected initialValue: T | undefined;
    protected options: Option<T>[] | undefined;
    protected optionsOpts: OptionsOpts<T> | undefined;
    protected raw: unknown | undefined;
    protected semanticsMapping: SemanticsMapping | undefined;
    protected semanticsPredicate: SemanticsPredicate<T> | undefined;
    abstract tName(): TName;
    assign(raw: unknown): this;
    autoCapitalizeBehavior(): AutoCapitalizeBehavior | undefined;
    clear(): void;
    example(): T;
    fmt(ifNullOrUndefined?: string): string;
    getDefaultValue(): T | undefined;
    getExamples(): T[] | undefined;
    getConstraintsForHuman(): ConstraintsForHuman | null;
    getInitialValue(): T | undefined;
    getOptions(): Option<T>[] | undefined;
    getOptionsCheckUC(): OptionsCheckUC | undefined;
    getOptionsFromUC(): OptionsFromUC<T> | undefined;
    getSemanticsMapping(): SemanticsMapping | undefined;
    getSemanticsPredicate(): SemanticsPredicate<T> | undefined;
    hasOptionsFromUC(): boolean;
    hasOptions(): boolean;
    hasStrictOptions(): boolean;
    htmlInputType(): HTMLInputType;
    isLimitedToOptions(): boolean;
    isSensitive(): boolean;
    jsonSchemaType(): JSONSchemaType;
    protobufType(): ProtobufFieldType;
    rnInputMode(): RNInputMode;
    setDefaultValue(defaultValue: T): this;
    setExamples(examples: T[]): this;
    setInitialValue(initialValue: T): this;
    restrictOptions(v: T[]): this;
    setOptions<OPI0 extends UCOPIBase>(options: Option<T>[], opts?: OptionsOpts<T, OPI0>): this;
    setSemanticsMapping(semanticsMapping: SemanticsMapping): this;
    setSemanticsPredicate(semanticsPredicate: SemanticsPredicate<T>): this;
    shouldTranslateOptions(): boolean;
    val(): T | undefined;
    validate(): Validation;
}
export {};
