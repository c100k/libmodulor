import { resolve } from 'node:path';

import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
    resolve: {
        alias: [
            {
                find: /^libmodulor$/,
                replacement: resolve(import.meta.dirname, 'dist/esm/index.js'),
            },
            {
                find: /^libmodulor\/locales\/(.+)$/,
                replacement: resolve(
                    import.meta.dirname,
                    'dist/esm/i18n/locales/$1.js',
                ),
            },
            {
                find: /^libmodulor\/(.+)$/,
                replacement: resolve(
                    import.meta.dirname,
                    'dist/esm/index.$1.js',
                ),
            },
        ],
    },
    test: {
        coverage: {
            exclude: ['src/apps/**/test', 'src/**/*.test.ts'],
            include: ['src'],
            reporter: ['html', 'lcov', 'text'],
            reportOnFailure: false,
        },
        env: loadEnv(mode, process.cwd(), ''),
        exclude: ['**/node_modules/**', '**/dist/**', '**/dist-examples/**'],
        reporters: ['verbose'],
    },
}));
