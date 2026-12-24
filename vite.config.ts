import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

import { PAGES } from './scripts/pages.mjs';
const pages = PAGES.map(p => p[0]);
const arPages = pages.filter(p => p !== '404');

const SSR = process.argv.includes('--ssr');
export default defineConfig(() => ({
  base: './',
  plugins: [react({ jsxImportSource: 'amc-jsx' })],
  resolve: { alias: { 'amc-jsx/jsx-runtime': resolve(import.meta.dirname, 'src/jsx/jsx-runtime.ts'), 'amc-jsx/jsx-dev-runtime': resolve(import.meta.dirname, 'src/jsx/jsx-dev-runtime.ts') } },
  build: SSR
    ? { ssr: 'src/ssr.tsx', outDir: 'dist-ssr', emptyOutDir: true, rollupOptions: { output: { format: 'esm', entryFileNames: 'ssr.mjs' } } }
    : {
        target: 'es2020',
        assetsDir: 'static',
        chunkSizeWarningLimit: 800,
        modulePreload: { polyfill: false },
        rollupOptions: {
          input: { ...Object.fromEntries(pages.map(p => [p, resolve(import.meta.dirname, `${p}.html`)])), ...Object.fromEntries(arPages.map(p => [`ar/${p}`, resolve(import.meta.dirname, `ar/${p}.html`)])) },
          output: {
            manualChunks(id) {
              if (id.includes('node_modules/three')) return 'three';
              if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
            }
          }
        }
      }
}));
