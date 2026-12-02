import type { SrcCodeEditor, SrcCodePath, SrcCodeValue } from '../../../../apps/Helper/index.js';
export declare class TypeScriptLibSrcCodeEditor implements SrcCodeEditor {
    arrayItemNames(src: string, constName: string, path: SrcCodePath): Promise<string[] | null>;
    insertArrayItemByName(src: string, constName: string, path: SrcCodePath, name: string): Promise<string>;
    insertObjectProp(src: string, constName: string, path: SrcCodePath, key: string, entries: [string, SrcCodeValue][]): Promise<string>;
    insertProp(src: string, constName: string, path: SrcCodePath, key: string, valueText: string): Promise<string>;
    insertStringArrayItem(src: string, constName: string, path: SrcCodePath, value: string): Promise<string>;
    objectKeys(src: string, constName: string, path: SrcCodePath): Promise<string[] | null>;
    removeProp(src: string, constName: string, path: SrcCodePath, key: string): Promise<string>;
    stringArray(src: string, constName: string, path: SrcCodePath): Promise<string[] | null>;
    stringValue(src: string, constName: string, path: SrcCodePath): Promise<string | null>;
    upsertStringProp(src: string, constName: string, path: SrcCodePath, key: string, value: string): Promise<string>;
    valueText(src: string, constName: string, path: SrcCodePath): Promise<string | null>;
    private compare;
    private findArray;
    private findConstInit;
    private findExpr;
    private findObject;
    private findProp;
    private itemName;
    private keyText;
    private lineIndent;
    private lineStart;
    private parse;
    private propName;
    private quote;
    private splice;
    private unwrap;
}
