import type { FilePath } from '../../../../dt/index.js';
import { type UCDefASTParser } from '../../../../testing/index.js';
import type { UCMetadata, UCName } from '../../../../uc/index.js';
import { type AppPaths, AppSrcEditor } from './AppSrcEditor.js';
export interface UCDescriptionField {
    dataType: string | null;
    name: string | null;
    nullable: boolean;
}
export interface UCDescription {
    clientPolicy: string | null;
    clientSteps: string[];
    filePath: FilePath;
    input: UCDescriptionField[];
    metadata: UCMetadata | null;
    name: UCName;
    output: UCDescriptionField[];
    output1: UCDescriptionField[];
    serverPolicy: string | null;
    serverSteps: string[];
}
export declare class UCDescriber {
    private appSrcEditor;
    private ucDefASTParser;
    constructor(appSrcEditor: AppSrcEditor, ucDefASTParser: UCDefASTParser);
    exec(paths: AppPaths, names: UCName[]): Promise<UCDescription[]>;
    private fields;
}
export declare function fieldsSpec(fields: UCDescriptionField[]): string;
export declare function lifecycleOf(d: UCDescription): 'client' | 'server';
