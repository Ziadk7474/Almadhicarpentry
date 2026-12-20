import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

import { PAGES } from './scripts/pages.mjs';
const pages = PAGES.map(p => p[0]);

const SSR = process.argv.includes('--ssr');
export default defineConfig(() => ({
  base: './',
  plugins: [react()],
  build: SSR
    ? { ssr: 'src/ssr.tsx', outDir: 'dist-ssr', emptyOutDir: true, rollupOptions: { output: { format: 'esm', entryFileNames: 'ssr.mjs' } } }
    : {
        target: 'es2020',
        assetsDir: 'static',
        chunkSizeWarningLimit: 800,
        modulePreload: { polyfill: false },
        rollupOptions: {
          input: Object.fromEntries(pages.map(p => [p, resolve(import.meta.dirname, `${p}.html`)])),
          output: {
            manualChunks(id) {
              if (id.includes('node_modules/three')) return 'three';
              if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
            }
          }
        }
      }
}));
