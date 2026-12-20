import { writeFileSync, mkdirSync } from 'node:fs';
import { PAGES, BASE } from './pages.mjs';
mkdirSync('src/entries', { recursive: true });
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const ORG = { '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': BASE + '#business', name: 'Al Madhi Carpentry',
  description: 'Wooden pallet manufacturer and supplier in Al Sajaa Industrial Area, Sharjah. New, used, heavy duty and custom pallets, plastic pallets, crates and wood shavings, delivered across the UAE.',
  url: BASE, logo: BASE + 'icon-512.png', image: BASE + 'assets/img/og-home.jpg', telephone: '+971505974922', email: 'almadhicarpentry@yahoo.com', foundingDate: '2003',
  address: { '@type': 'PostalAddress', streetAddress: 'Al Sajaa Industrial Area', addressLocality: 'Sharjah', addressCountry: 'AE' },
  areaServed: ['Sharjah', 'Dubai', 'Abu Dhabi', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'],
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '06:00', closes: '18:00' }],
  sameAs: ['https://www.instagram.com/almadhicarpentry/'] };
for (const [slug, imp, , title, desc, og = 'og.jpg'] of PAGES) {
  writeFileSync(`src/entries/${slug}.page.tsx`, `${imp}\nexport default Page;\n`);
  writeFileSync(`src/entries/${slug}.tsx`, `import { StrictMode } from 'react';\nimport { hydrateRoot } from 'react-dom/client';\nimport '../styles.css';\nimport '../parts.css';\nimport Page from './${slug}.page';\n\nhydrateRoot(document.getElementById('root')!, <StrictMode><Page /></StrictMode>);\n`);
  const canon = BASE + (slug === 'index' ? '' : slug + '.html');
  const ld = slug === 'index' ? [ORG, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Al Madhi Carpentry', url: BASE }]
    : slug === '404' ? [] : [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: BASE }, { '@type': 'ListItem', position: 2, name: title.split(' | ')[0], item: canon }] }];
  const h1 = title.split(' | ')[0];
  writeFileSync(`${slug}.html`, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; frame-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${slug === '404' ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${canon}">
<meta name="theme-color" content="#f7f4ef">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Al Madhi Carpentry">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${BASE}assets/img/${og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="assets/fonts/jakarta.woff2" as="font" type="font/woff2" crossorigin>
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body>
<div id="root"></div>
<script type="module" src="/src/entries/${slug}.tsx"></script>
</body>
</html>
`);
}
writeFileSync('src/ssr.tsx', `import { StrictMode } from 'react';\nimport { renderToString } from 'react-dom/server';\n${PAGES.map(([slug], i) => `import P${i} from './entries/${slug}.page';`).join('\n')}\nconst MAP: Record<string, () => JSX.Element> = { ${PAGES.map(([slug], i) => `'${slug}': P${i}`).join(', ')} };\nexport function render(slug: string) { const Page = MAP[slug]; return renderToString(<StrictMode><Page /></StrictMode>); }\n`);
/* sitemap: every real page, never the 404 */
const today = new Date().toISOString().slice(0, 10);
writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.filter(p => p[0] !== '404').map(([slug]) => `  <url><loc>${slug === 'index' ? BASE : BASE + slug + '.html'}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
/* old addresses from the first website, still in Google: send each one to its new page */
const OLD = { 'New-Pallets': 'new-pallets.html', 'Used-Pallets': 'used-pallets.html', 'Heavy-Duty-Pallets': 'heavy-duty-pallets.html',
  'Boxes-Crates': 'boxes-and-crates.html', 'Custom-Quality-Pallets': 'custom-pallets.html', 'Custom-Sized-Pallets': 'custom-pallets.html',
  'Home-Furniture-Pallets': 'furniture-pallets.html', 'Plastic-Pallets-New': 'plastic-pallets.html', 'Plastic-Pallets-Used': 'plastic-pallets.html',
  'Wood-Shavings': 'wood-shavings.html', 'We-Buy': 'we-buy.html', 'Pallets': 'products.html', 'Gallery': 'about.html', 'About': 'about.html',
  'Contact': 'contact.html', 'index': '' };
for (const [from, to] of Object.entries(OLD)) {
  const url = BASE + to;
  writeFileSync(`public/${from}.dc.html`, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Al Madhi Carpentry</title><meta name="robots" content="noindex"><link rel="canonical" href="${url}"><meta http-equiv="refresh" content="0; url=${to || './'}"></head><body><p><a href="${to || './'}">Continue to Al Madhi Carpentry</a></p></body></html>\n`);
}
mkdirSync('public/.well-known', { recursive: true });
writeFileSync('public/.well-known/security.txt', 'Contact: mailto:almadhicarpentry@yahoo.com\nExpires: 2027-11-04T00:00:00.000Z\nPreferred-Languages: en, ar, ur\nCanonical: https://almadhicarpentry.com/.well-known/security.txt\n');
writeFileSync('public/.nojekyll', '');
console.log('generated', PAGES.length, 'pages, sitemap and', Object.keys(OLD).length, 'redirects');
