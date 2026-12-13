var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { injectable } from 'inversify';
import { createSourceFile, isArrayLiteralExpression, isAsExpression, isIdentifier, isObjectLiteralExpression, isParenthesizedExpression, isPropertyAssignment, isSatisfiesExpression, isStringLiteral, isVariableStatement, ScriptTarget, } from 'typescript';
const INDENT = '    ';
const MAX_LINE_LENGTH = 80;
const ERR_NOT_FOUND = (constName, path) => `Could not find ${[constName, ...path].join('.')} as a literal`;
const ERR_EXISTING_KEY = (constName, path, key) => `${[constName, ...path, key].join('.')} already exists`;
let TypeScriptLibSrcCodeEditor = class TypeScriptLibSrcCodeEditor {
    async arrayItemNames(src, constName, path) {
        const arr = this.findArray(this.parse(src), constName, path);
        if (!arr) {
            return null;
        }
        const names = [];
        for (const el of arr.elements) {
            const name = this.itemName(el);
            if (name !== null) {
                names.push(name);
            }
        }
        return names;
    }
    async insertArrayItemByName(src, constName, path, name) {
        const arr = this.findArray(this.parse(src), constName, path);
        if (!arr) {
            throw new Error(ERR_NOT_FOUND(constName, path));
        }
        const items = arr.elements.map((el) => ({
            name: this.itemName(el) ?? '',
            text: src.slice(el.getStart(), el.end),
        }));
        if (items.some((i) => i.name === name)) {
            return src;
        }
        items.push({ name, text: `{ name: ${this.quote(name)} }` });
        items.sort((a, b) => this.compare(a.name, b.name));
        const start = arr.getStart();
        const indent = this.lineIndent(src, start);
        const lineBefore = src.slice(this.lineStart(src, start), start);
        const lineAfter = src.slice(arr.end).match(/^[^\n]*/)?.[0] ?? '';
        const inline = `[${items.map((i) => i.text).join(', ')}]`;
        const text = `${lineBefore}${inline}${lineAfter}`.length <= MAX_LINE_LENGTH &&
            !inline.includes('\n')
            ? inline
            : `[\n${items.map((i) => `${indent}${INDENT}${i.text},`).join('\n')}\n${indent}]`;
        return this.splice(src, start, arr.end, text);
    }
    async insertObjectProp(src, constName, path, key, entries) {
        const obj = this.findObject(this.parse(src), constName, path);
        if (!obj) {
            throw new Error(ERR_NOT_FOUND(constName, path));
        }
        const indent = `${this.lineIndent(src, obj.getStart())}${INDENT}`;
        const lines = entries.map(([k, v]) => `${indent}${INDENT}${this.keyText(k)}: ${typeof v === 'string' ? this.quote(v) : String(v)},`);
        return this.insertProp(src, constName, path, key, lines.length > 0 ? `{\n${lines.join('\n')}\n${indent}}` : '{}');
    }
    async insertProp(src, constName, path, key, valueText) {
        const obj = this.findObject(this.parse(src), constName, path);
        if (!obj) {
            throw new Error(ERR_NOT_FOUND(constName, path));
        }
        if (this.findProp(obj, key)) {
            throw new Error(ERR_EXISTING_KEY(constName, path, key));
        }
        const indent = `${this.lineIndent(src, obj.getStart())}${INDENT}`;
        const line = `${indent}${this.keyText(key)}: ${valueText},`;
        const before = obj.properties.filter(isPropertyAssignment).find((p) => {
            const name = this.propName(p);
            return name !== null && this.compare(name, key) > 0;
        });
        if (before) {
            const start = this.lineStart(src, before.getStart());
            return this.splice(src, start, start, `${line}\n`);
        }
        const last = obj.properties[obj.properties.length - 1];
        if (!last) {
            return this.splice(src, obj.getStart(), obj.end, `{\n${line}\n${this.lineIndent(src, obj.getStart())}}`);
        }
        const { hasTrailingComma } = obj.properties;
        const afterLast = hasTrailingComma
            ? src.indexOf(',', last.end) + 1
            : last.end;
        return this.splice(src, afterLast, afterLast, `${hasTrailingComma ? '' : ','}\n${line}`);
    }
    async insertStringArrayItem(src, constName, path, value) {
        const arr = this.findArray(this.parse(src), constName, path);
        if (!arr) {
            throw new Error(ERR_NOT_FOUND(constName, path));
        }
        const values = arr.elements
            .filter(isStringLiteral)
            .map((el) => el.text);
        if (values.includes(value)) {
            return src;
        }
        values.push(value);
        values.sort((a, b) => this.compare(a, b));
        return this.splice(src, arr.getStart(), arr.end, `[${values.map((v) => this.quote(v)).join(', ')}]`);
    }
    async objectKeys(src, constName, path) {
        const obj = this.findObject(this.parse(src), constName, path);
        if (!obj) {
            return null;
        }
        const keys = [];
        for (const prop of obj.properties) {
            if (isPropertyAssignment(prop)) {
                const name = this.propName(prop);
                if (name !== null) {
                    keys.push(name);
                }
            }
        }
        return keys;
    }
    async removeProp(src, constName, path, key) {
        const obj = this.findObject(this.parse(src), constName, path);
        if (!obj) {
            throw new Error(ERR_NOT_FOUND(constName, path));
        }
        const prop = this.findProp(obj, key);
        if (!prop) {
            return src;
        }
        const start = this.lineStart(src, prop.getStart());
        const trailing = src.slice(prop.end).match(/^[ \t]*,?[ \t]*\n?/)?.[0] ?? '';
        const out = this.splice(src, start, prop.end + trailing.length, '');
        const updated = this.findObject(this.parse(out), constName, path);
        if (updated &&
            updated.properties.length === 0 &&
            out.slice(updated.getStart(), updated.end).trim() !== '{}') {
            return this.splice(out, updated.getStart(), updated.end, '{}');
        }
        return out;
    }
    async stringArray(src, constName, path) {
        const arr = this.findArray(this.parse(src), constName, path);
        if (!arr) {
            return null;
        }
        return arr.elements.filter(isStringLiteral).map((el) => el.text);
    }
    async stringValue(src, constName, path) {
        const expr = this.findExpr(this.parse(src), constName, path);
        return expr && isStringLiteral(expr) ? expr.text : null;
    }
    async upsertStringProp(src, constName, path, key, value) {
        const out = await this.removeProp(src, constName, path, key);
        return this.insertProp(out, constName, path, key, this.quote(value));
    }
    async valueText(src, constName, path) {
        const expr = this.findExpr(this.parse(src), constName, path);
        return expr ? src.slice(expr.getStart(), expr.end) : null;
    }
    compare(a, b) {
        return a < b ? -1 : a > b ? 1 : 0;
    }
    findArray(sf, constName, path) {
        const expr = this.findExpr(sf, constName, path);
        return expr && isArrayLiteralExpression(expr) ? expr : null;
    }
    findConstInit(sf, constName) {
        for (const statement of sf.statements) {
            if (!isVariableStatement(statement)) {
                continue;
            }
            for (const decl of statement.declarationList.declarations) {
                if (isIdentifier(decl.name) &&
                    decl.name.text === constName &&
                    decl.initializer) {
                    return this.unwrap(decl.initializer);
                }
            }
        }
        return null;
    }
    findExpr(sf, constName, path) {
        let current = this.findConstInit(sf, constName);
        for (const key of path) {
            if (!current || !isObjectLiteralExpression(current)) {
                return null;
            }
            const prop = this.findProp(current, key);
            if (!prop) {
                return null;
            }
            current = this.unwrap(prop.initializer);
        }
        return current;
    }
    findObject(sf, constName, path) {
        const expr = this.findExpr(sf, constName, path);
        return expr && isObjectLiteralExpression(expr) ? expr : null;
    }
    findProp(obj, key) {
        for (const prop of obj.properties) {
            if (isPropertyAssignment(prop) && this.propName(prop) === key) {
                return prop;
            }
        }
        return null;
    }
    itemName(el) {
        if (!isObjectLiteralExpression(el)) {
            return null;
        }
        const prop = this.findProp(el, 'name');
        return prop && isStringLiteral(prop.initializer)
            ? prop.initializer.text
            : null;
    }
    keyText(key) {
        return /^[A-Za-z_$][\w$]*$/.test(key) ? key : this.quote(key);
    }
    lineIndent(src, pos) {
        return src.slice(this.lineStart(src, pos)).match(/^[ \t]*/)?.[0] ?? '';
    }
    lineStart(src, pos) {
        return src.lastIndexOf('\n', pos - 1) + 1;
    }
    parse(src) {
        return createSourceFile('src.ts', src, ScriptTarget.Latest, true);
    }
    propName(prop) {
        const { name } = prop;
        if (isIdentifier(name) || isStringLiteral(name)) {
            return name.text;
        }
        return null;
    }
    quote(value) {
        return `'${value.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;
    }
    splice(src, start, end, replacement) {
        return `${src.slice(0, start)}${replacement}${src.slice(end)}`;
    }
    unwrap(expr) {
        let current = expr;
        while (isSatisfiesExpression(current) ||
            isAsExpression(current) ||
            isParenthesizedExpression(current)) {
            current = current.expression;
        }
        return current;
    }
};
TypeScriptLibSrcCodeEditor = __decorate([
    injectable()
], TypeScriptLibSrcCodeEditor);
export { TypeScriptLibSrcCodeEditor };
