import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { PageHeader } from '../components/Sections';
import { openCookieSettings } from '../components/Cookies';
import legal from '../content/legal.json';
import legalAr from '../content/legal-ar.json';
import { isAr } from '../lib/i18n';

const TITLES: Record<string, [string, string]> = {
  privacy: ['Privacy policy', 'Privacy'], terms: ['Terms and conditions', 'Terms'], cookies: ['Cookie policy', 'Cookies'], accessibility: ['Accessibility', 'Accessibility']
};
type Doc = { lead: string; date: string; toc: [string, string][]; doc: string };

export default function Legal({ slug }: { slug: keyof typeof TITLES }) {
  const d = ((isAr() ? legalAr : legal) as Record<string, Doc>)[slug];
  const [title, crumb] = TITLES[slug];
  const [cur, setCur] = useState('');
  useEffect(() => {
    const on = () => { let c = ''; d.toc.forEach(([id]) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * 0.35) c = id; }); setCur(c); };
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on);
  }, [d]);
  return (
    <Layout page={slug}>
      <PageHeader crumb={crumb} eyebrow="Legal" title={title} lead={d.lead}><p className="updated rise">{d.date}</p></PageHeader>
      <section className="sec legal-sec">
        <div className="wrap legal">
          <aside className="toc">
            <nav aria-label="On this page"><p>On this page</p>{d.toc.map(([id, t]) => <a key={id} href={`#${id}`} className={cur === id ? 'on' : ''}>{t}</a>)}</nav>
            <nav aria-label="Legal pages" className="other"><p>Legal</p>{Object.entries(TITLES).map(([k, [t]]) => <a key={k} href={`${k}.html`} aria-current={k === slug ? 'page' : undefined} className={k === slug ? 'on' : ''}>{t}</a>)}</nav>
          </aside>
          <article className="prose" onClick={e => { if ((e.target as HTMLElement).closest('[data-cookie-settings]')) openCookieSettings(); }} dangerouslySetInnerHTML={{ __html: d.doc }} />
        </div>
      </section>
    </Layout>
  );
}
