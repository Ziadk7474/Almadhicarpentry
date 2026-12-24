import { writeFileSync, mkdirSync } from 'node:fs';
import { PAGES, BASE } from './pages.mjs';
import { AR_META, AR_KW, AR_ORG_DESC } from './ar-meta.mjs';
mkdirSync('src/entries', { recursive: true });
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const ORG = { '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': BASE + '#business', name: 'Al Madhi Carpentry', alternateName: 'Al Madhi',
  description: 'Wooden pallet manufacturer and supplier in Al Sajaa Industrial Area, Sharjah, UAE, since 2003. New, used, euro, heavy duty and custom pallets, plastic pallets, boxes and crates and wood shavings, with ISPM-15 heat treatment on request and delivery across the UAE.',
  url: BASE, logo: { '@type': 'ImageObject', url: BASE + 'logo-512.png', width: 512, height: 512 }, image: BASE + 'assets/img/og-home.jpg',
  telephone: '+971505974922', email: 'almadhicarpentry@yahoo.com', foundingDate: '2003',
  address: { '@type': 'PostalAddress', streetAddress: 'Al Sajaa Industrial Area', addressLocality: 'Sharjah', addressRegion: 'Sharjah', addressCountry: 'AE' },
  areaServed: ['Sharjah', 'Dubai', 'Abu Dhabi', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'].map(n => ({ '@type': 'City', name: n })),
  contactPoint: [{ '@type': 'ContactPoint', telephone: '+971505974922', contactType: 'sales', areaServed: 'AE', availableLanguage: ['English', 'Arabic', 'Urdu'] }],
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '06:00', closes: '18:00' }],
  knowsAbout: ['Wooden pallets', 'Euro pallets', 'Used pallets', 'Heavy duty pallets', 'Custom pallets', 'ISPM-15 heat treatment', 'Plastic pallets', 'Export crates', 'Wood shavings'],
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Pallets and wood packaging', itemListElement: [
    ['New wooden pallets', 'new-pallets'], ['Used pallets', 'used-pallets'], ['Heavy duty pallets', 'heavy-duty-pallets'], ['Custom pallets', 'custom-pallets'],
    ['Plastic pallets', 'plastic-pallets'], ['Wooden boxes and crates', 'boxes-and-crates'], ['Pallets for furniture', 'furniture-pallets'], ['Wood shavings', 'wood-shavings']
  ].map(([n, u]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Product', name: n, url: BASE + u + '.html' } })) },
  sameAs: ['https://www.instagram.com/almadhicarpentry/'] };
/* search words people in the UAE use, per page (also written into the page text itself) */
const KW = {
  index: 'wooden pallets, pallet manufacturer UAE, pallet supplier Sharjah, pallets Dubai, euro pallets, used pallets, heat treated pallets, ISPM-15 pallets, custom pallets, Al Sajaa',
  products: 'wooden pallets, plastic pallets, wooden crates, export boxes, wood shavings, pallets Sharjah, pallets Dubai',
  'custom-pallets': 'custom pallets, pallet size, made to order pallets, pallet design, pallet builder, pallets Sharjah',
  'new-pallets': 'new pallets, wooden pallets, euro pallets, 100 x 120 pallet, heat treated pallets, ISPM-15, pallets Dubai',
  'used-pallets': 'used pallets, second hand pallets, cheap pallets, pallets for sale Sharjah, used pallets Dubai',
  'heavy-duty-pallets': 'heavy duty pallets, strong pallets, pallets for steel, export pallets, pallets UAE',
  'plastic-pallets': 'plastic pallets, used plastic pallets, plastic pallets Sharjah, plastic pallets Dubai',
  'boxes-and-crates': 'wooden boxes, export crates, wooden crates, machinery crates, packing boxes Sharjah',
  'furniture-pallets': 'pallet furniture, pallet sofa, pallet table, sanded pallets, pallets for decor',
  'wood-shavings': 'wood shavings, wood shavings sacks, animal bedding, wood shavings Sharjah',
  'we-buy': 'buy used pallets, sell pallets, scrap pallets, used timber, pallet buyers UAE',
  delivery: 'pallet delivery, pallets Dubai, pallets Abu Dhabi, pallets Ajman, pallets UAE',
};
const AR_PAGES = PAGES.filter(p => p[0] !== '404');
const urlOf = (slug, lang) => BASE + (lang === 'ar' ? 'ar/' : '') + (slug === 'index' ? '' : slug + '.html');
mkdirSync('ar', { recursive: true });
for (const [slug, imp, , titleEn, descEn, og = 'og.jpg'] of PAGES) {
  writeFileSync(`src/entries/${slug}.page.tsx`, `${imp}\nexport default Page;\n`);
  for (const lang of slug === '404' ? ['en'] : ['en', 'ar']) {
    const ar = lang === 'ar', up = ar ? '../' : '';
    const m = ar ? AR_META[slug] : null;
    if (ar && !m) throw new Error('no Arabic title for ' + slug);
    const title = ar ? m[0] : titleEn, desc = ar ? m[1] : descEn;
    const entry = ar ? `ar-${slug}` : slug;
    writeFileSync(`src/entries/${entry}.tsx`, `import { StrictMode } from 'react';\nimport { hydrateRoot } from 'react-dom/client';\nimport '../styles.css';\nimport '../parts.css';\n${ar ? "import '../rtl.css';\nimport { setLang, MISS } from '../lib/i18n';\nimport { AR, AR_RULES } from '../lib/ar';\nsetLang('ar', AR, AR_RULES);\n(window as unknown as { __arMiss: Set<string> }).__arMiss = MISS;\n" : ''}import Page from './${slug}.page';\n\nhydrateRoot(document.getElementById('root')!, <StrictMode><Page /></StrictMode>);\n`);
    const canon = urlOf(slug, lang);
    const name = ar ? 'منجرة الماضي' : 'Al Madhi Carpentry';
    const ld = slug === 'index' ? [ar ? { ...ORG, name: 'منجرة الماضي', alternateName: ['Al Madhi Carpentry', 'Al Madhi'], url: canon, description: AR_ORG_DESC } : ORG,
        { '@context': 'https://schema.org', '@type': 'WebSite', '@id': canon + '#website', name, alternateName: ar ? ['Al Madhi Carpentry', 'الماضي'] : ['Al Madhi', 'منجرة الماضي', 'almadhicarpentry.com'], url: canon, inLanguage: lang, publisher: { '@id': BASE + '#business' } }]
      : slug === '404' ? [] : [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: ar ? 'الرئيسية' : 'Home', item: urlOf('index', lang) }, { '@type': 'ListItem', position: 2, name: title.split(' | ')[0], item: canon }] }];
    const alt = slug === '404' ? '' : `<link rel="alternate" hreflang="en" href="${urlOf(slug, 'en')}">\n<link rel="alternate" hreflang="ar" href="${urlOf(slug, 'ar')}">\n<link rel="alternate" hreflang="x-default" href="${urlOf(slug, 'en')}">\n`;
    writeFileSync(`${ar ? 'ar/' : ''}${slug}.html`, `<!DOCTYPE html>
<html lang="${lang}"${ar ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; frame-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${(ar ? AR_KW[slug] : KW[slug]) ? `<meta name="keywords" content="${esc(ar ? AR_KW[slug] : KW[slug])}">\n` : ''}${slug !== '404' ? '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">\n<meta name="geo.region" content="AE-SH">\n<meta name="geo.placename" content="Al Sajaa, Sharjah">\n' : '<meta name="robots" content="noindex">\n'}<link rel="canonical" href="${canon}">
${alt}<meta name="theme-color" content="#f7f4ef">
<meta name="application-name" content="${name}">
<meta name="apple-mobile-web-app-title" content="${ar ? 'الماضي' : 'Al Madhi'}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${BASE}assets/img/${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${ar ? 'شعار منجرة الماضي مع طبلية خشبية' : 'Al Madhi Carpentry logo with a wooden pallet'}">
<meta property="og:locale" content="${ar ? 'ar_AE' : 'en_AE'}">
<meta property="og:locale:alternate" content="${ar ? 'en_AE' : 'ar_AE'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}favicon.ico" sizes="48x48">
<link rel="icon" href="${up}assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${up}favicon-96.png" sizes="96x96" type="image/png">
<link rel="icon" href="${up}icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="${up}icon-180.png">
<link rel="manifest" href="${up}site.webmanifest">
<link rel="preload" href="${up}assets/fonts/${ar ? 'plex-arabic-500.woff2' : 'jakarta.woff2'}" as="font" type="font/woff2" crossorigin>
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body>
<div id="root"></div>
<script type="module" src="/src/entries/${entry}.tsx"></script>
</body>
</html>
`);
  }
}
writeFileSync('src/ssr.tsx', `import { StrictMode } from 'react';\nimport { renderToString } from 'react-dom/server';\nimport { setLang, MISS } from './lib/i18n';\nimport { AR, AR_RULES } from './lib/ar';\n${PAGES.map(([slug], i) => `import P${i} from './entries/${slug}.page';`).join('\n')}\nconst MAP: Record<string, () => JSX.Element> = { ${PAGES.map(([slug], i) => `'${slug}': P${i}`).join(', ')} };\nexport function render(slug: string, lang: 'en' | 'ar' = 'en') { setLang(lang, AR, AR_RULES); const Page = MAP[slug]; const html = renderToString(<StrictMode><Page /></StrictMode>); setLang('en'); return html; }\nexport const misses = () => [...MISS];\n`);
/* sitemap: every real page, never the 404 */
const today = new Date().toISOString().slice(0, 10);
writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${AR_PAGES.flatMap(([slug]) => ['en', 'ar'].map(l => `  <url><loc>${urlOf(slug, l)}</loc><lastmod>${today}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${urlOf(slug, 'en')}"/><xhtml:link rel="alternate" hreflang="ar" href="${urlOf(slug, 'ar')}"/></url>`)).join('\n')}\n</urlset>\n`);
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
