import ts from 'typescript';
import { UC_DEF_SUFFIX, UC_LIFECYCLE_PROP_NAME, UC_LIFECYCLE_SERVER_PROP_NAME, } from '../../convention.js';
export function transform(code, fileName) {
    const sourceFile = ts.createSourceFile(fileName, code, ts.ScriptTarget.ESNext);
    const result = ts.transform(sourceFile, [transformer()]);
    const transformed = result.transformed[0];
    if (!transformed) {
        throw new Error(`Could not transform file : ${fileName}`);
    }
    const printer = ts.createPrinter();
    return printer.printFile(transformed);
}
function transformer() {
    return (context) => {
        return (sourceFile) => {
            const { factory } = context;
            const serverIdentifiers = new Set();
            function visit(node) {
                if (!isUCDDeclaration(sourceFile, node)) {
                    return ts.visitEachChild(node, visit, context);
                }
                const rootObj = node.initializer;
                const lifecycle = findLifecycleProp(sourceFile, rootObj);
                if (!lifecycle) {
                    return ts.visitEachChild(node, visit, context);
                }
                const lifecycleObj = lifecycle.initializer;
                const server = findServerProp(sourceFile, lifecycleObj);
                if (!server) {
                    return ts.visitEachChild(node, visit, context);
                }
                collectIdentifiers(server.initializer, serverIdentifiers);
                // Nodes are immutable so we need to re-create the whole tree
                const newServer = factory.updatePropertyAssignment(server, server.name, factory.createTrue());
                const newLifecycleObj = factory.updateObjectLiteralExpression(lifecycleObj, lifecycleObj.properties.map((p) => p === server ? newServer : p));
                const newLifecycle = factory.updatePropertyAssignment(lifecycle, lifecycle.name, newLifecycleObj);
                const newRootObj = factory.updateObjectLiteralExpression(rootObj, rootObj.properties.map((p) => p === lifecycle ? newLifecycle : p));
                return factory.updateVariableDeclaration(node, node.name, node.exclamationToken, node.type, newRootObj);
            }
            const visited = ts.visitNode(sourceFile, visit);
            if (serverIdentifiers.size === 0) {
                return visited;
            }
            const used = new Set();
            for (const st of visited.statements) {
                if (!ts.isImportDeclaration(st)) {
                    collectIdentifiers(st, used);
                }
            }
            const statements = visited.statements.flatMap((st) => {
                const clause = ts.isImportDeclaration(st)
                    ? st.importClause
                    : undefined;
                const bindings = clause?.namedBindings;
                if (!ts.isImportDeclaration(st) ||
                    !clause ||
                    !bindings ||
                    !ts.isNamedImports(bindings)) {
                    return [st];
                }
                const elements = bindings.elements.filter((e) => !serverIdentifiers.has(e.name.text) ||
                    used.has(e.name.text));
                if (elements.length === bindings.elements.length) {
                    return [st];
                }
                if (elements.length === 0 && !clause.name) {
                    return [];
                }
                return [
                    factory.updateImportDeclaration(st, st.modifiers, factory.updateImportClause(clause, clause.phaseModifier, clause.name, factory.updateNamedImports(bindings, elements)), st.moduleSpecifier, st.attributes),
                ];
            });
            return factory.updateSourceFile(visited, statements);
        };
    };
}
function collectIdentifiers(node, identifiers) {
    if (ts.isIdentifier(node)) {
        identifiers.add(node.text);
    }
    ts.forEachChild(node, (child) => collectIdentifiers(child, identifiers));
}
function isUCDDeclaration(sourceFile, node) {
    if (!ts.isVariableDeclaration(node)) {
        return false;
    }
    const name = node.name.getText(sourceFile);
    return (name.endsWith(UC_DEF_SUFFIX) &&
        !!node.initializer &&
        ts.isObjectLiteralExpression(node.initializer));
}
function findLifecycleProp(sourceFile, rootObj) {
    return rootObj.properties.find((p) => ts.isPropertyAssignment(p) &&
        ts.isIdentifier(p.name) &&
        p.name.getText(sourceFile) === UC_LIFECYCLE_PROP_NAME &&
        ts.isObjectLiteralExpression(p.initializer));
}
function findServerProp(sourceFile, lifecycleObj) {
    return lifecycleObj.properties.find((p) => ts.isPropertyAssignment(p) &&
        ts.isIdentifier(p.name) &&
        p.name.getText(sourceFile) === UC_LIFECYCLE_SERVER_PROP_NAME);
}
