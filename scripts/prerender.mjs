/* puts the rendered HTML of every page into dist, so the page shows before any script runs */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { PAGES } from './pages.mjs';
const { render } = await import('../dist-ssr/ssr.mjs');
for (const [slug] of PAGES) {
  const f = `dist/${slug}.html`, html = readFileSync(f, 'utf8');
  if (!html.includes('<div id="root"></div>')) throw new Error('root not found in ' + f);
  let out = html.replace('<div id="root"></div>', `<div id="root">${render(slug)}</div>`);
  /* the 404 page can be shown at any address, even a deep one, so its links and files must start from the site root */
  if (slug === '404') out = out.replace('<head>', '<head>\n<base href="/">');
  writeFileSync(f, out);
}
rmSync('dist-ssr', { recursive: true, force: true });
console.log('prerendered', PAGES.length, 'pages');
