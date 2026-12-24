/* puts the rendered HTML of every page into dist, so the page shows before any script runs */
import { readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { PAGES } from './pages.mjs';
const { render, misses } = await import('../dist-ssr/ssr.mjs');
const JOBS = [...PAGES.map(([s]) => [s, 'en']), ...PAGES.filter(([s]) => s !== '404').map(([s]) => [s, 'ar'])];
for (const [slug, lang] of JOBS) {
  const ar = lang === 'ar', up = ar ? '../' : './';
  const f = `dist/${ar ? 'ar/' : ''}${slug}.html`, html = readFileSync(f, 'utf8');
  if (!html.includes('<div id="root"></div>')) throw new Error('root not found in ' + f);
  let out = html.replace('<div id="root"></div>', `<div id="root">${render(slug, lang)}</div>`);
  /* the 404 page can be shown at any address, even a deep one, so its links and files must start from the site root */
  /* pages that open on a 3D pallet: start downloading the 3D code with the page, not after it */
  if (slug === 'index' || slug === 'custom-pallets') {
    const st = readdirSync('dist/static').filter(f => /^(engine|three)-.*\.js$/.test(f));
    out = out.replace('</head>', st.map(f => `<link rel="modulepreload" crossorigin href="${up}static/${f}">`).join('\n') + '\n</head>');
  }
  if (slug === '404') out = out.replace('<head>', '<head>\n<base href="/">');
  writeFileSync(f, out);
}
writeFileSync('/tmp/ar-miss.json', JSON.stringify(misses(), null, 1));
rmSync('dist-ssr', { recursive: true, force: true });
console.log('prerendered', JOBS.length, 'pages,', misses().length, 'Arabic strings missing');
