var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { inject, injectable } from 'inversify';
import { optsAllSet, } from '../../../../testing/index.js';
import { AppSrcEditor } from './AppSrcEditor.js';
let UCDescriber = class UCDescriber {
    appSrcEditor;
    ucDefASTParser;
    constructor(appSrcEditor, ucDefASTParser) {
        this.appSrcEditor = appSrcEditor;
        this.ucDefASTParser = ucDefASTParser;
    }
    async exec(paths, names) {
        const filePaths = names.map((name) => this.appSrcEditor.ucdFilePath(paths, name));
        await this.ucDefASTParser.init(optsAllSet(undefined), filePaths);
        const descriptions = [];
        for await (const [idx, name] of names.entries()) {
            const filePath = filePaths[idx];
            const d = {
                clientPolicy: null,
                clientSteps: [],
                filePath,
                input: [],
                metadata: null,
                name,
                output: [],
                output1: [],
                serverPolicy: null,
                serverSteps: [],
            };
            await this.ucDefASTParser.processFile(filePath, () => { }, () => { }, (_name, fields) => {
                d.input = this.fields(fields);
            }, (_name, fields, opiIdx) => {
                if (opiIdx === 0) {
                    d.output = this.fields(fields);
                }
                else {
                    d.output1 = this.fields(fields);
                }
            }, (lifecycle, step) => {
                if (lifecycle === 'client') {
                    d.clientSteps.push(step);
                }
                else {
                    d.serverSteps.push(step);
                }
            }, (lifecycle, policy) => {
                if (lifecycle === 'client') {
                    d.clientPolicy = policy;
                }
                else {
                    d.serverPolicy = policy;
                }
            }, (metadata) => {
                d.metadata = metadata;
            });
            descriptions.push(d);
        }
        return descriptions;
    }
    fields(fields) {
        return fields.map(({ value: { dataType, name, raw } }) => {
            const nullable = raw?.endsWith('| null') ?? false;
            return {
                dataType: dataType ??
                    raw?.split(':')[1]?.replace('| null', '').trim() ??
                    null,
                name,
                nullable,
            };
        });
    }
};
UCDescriber = __decorate([
    injectable(),
    __param(0, inject(AppSrcEditor)),
    __param(1, inject('UCDefASTParser')),
    __metadata("design:paramtypes", [AppSrcEditor, Object])
], UCDescriber);
export { UCDescriber };
export function fieldsSpec(fields) {
    return fields
        .filter((f) => f.name !== 'id')
        .map((f) => `${f.name}${f.nullable ? '?' : ''}:${f.dataType}`)
        .join(',');
}
export function lifecycleOf(d) {
    return d.serverPolicy ? 'server' : 'client';
}
