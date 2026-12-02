import type { AppName } from '../../../../app/index.js';
import type { DirPath, FilePath } from '../../../../dt/index.js';
import { type FSManager } from '../../../../std/index.js';
import type { UCMetadata, UCName } from '../../../../uc/index.js';
import type { SrcCodeEditor } from './SrcCodeEditor.js';
export interface AppPaths {
    i18n: FilePath;
    index: FilePath;
    manifest: FilePath;
    root: DirPath;
    ucds: DirPath;
}
export declare class AppSrcEditor {
    private fsManager;
    private srcCodeEditor;
    constructor(fsManager: FSManager, srcCodeEditor: SrcCodeEditor);
    paths(appsPath: DirPath, appName: AppName): AppPaths;
    appNames(appsPath: DirPath): Promise<AppName[]>;
    assertAppExists(paths: AppPaths): Promise<void>;
    assertUCExists(paths: AppPaths, name: UCName): Promise<void>;
    ucdFilePath(paths: AppPaths, name: UCName): FilePath;
    ucNamesFromFiles(paths: AppPaths): Promise<UCName[]>;
    registerUC(paths: AppPaths, metadata: UCMetadata): Promise<boolean>;
    unregisterUC(paths: AppPaths, name: UCName): Promise<boolean>;
    renameUCInManifest(paths: AppPaths, from: UCName, to: UCName): Promise<boolean>;
    updateUCI18nKeys(paths: AppPaths, from: UCName, to: UCName | null): Promise<number>;
    tsFiles(paths: AppPaths): Promise<FilePath[]>;
    mv(src: FilePath, dest: FilePath): Promise<void>;
}
