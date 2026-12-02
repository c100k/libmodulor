import { UC_ACTION_ICONS, UC_FILE_SUFFIXES, UC_SUFFIXES } from './consts.js';
export function fileImportName(name) {
    if (name.endsWith('.ts')) {
        return name.replaceAll('.ts', '.js');
    }
    return `${name}.js`;
}
export function successMessage(item) {
    return `${item} created successfully !`;
}
export function defaultUCMetadata(name) {
    const action = Object.keys(UC_ACTION_ICONS).find((a) => name.startsWith(a)) ?? 'Create';
    const metadata = {
        action,
        icon: UC_ACTION_ICONS[action],
        name,
    };
    if (action === 'Delete') {
        metadata.sensitive = true;
    }
    return metadata;
}
export function ucRefPattern(name) {
    return new RegExp(`(?<![A-Za-z0-9_$])${name}(?=(?:${UC_SUFFIXES.join('|')})(?![A-Za-z0-9_$]))|(?<=ucReg\\.)${name}(?![A-Za-z0-9_$])`, 'g');
}
export function ucNamePattern(name) {
    return new RegExp(`(?<![A-Za-z0-9_$])${name}(?![A-Za-z0-9_$])`, 'g');
}
export function ucOwnFileNames(name) {
    return UC_FILE_SUFFIXES.map((s) => `${name}${s}.ts`);
}
export function ucI18nKeyPrefix(name) {
    return `uc_${name}_`;
}
