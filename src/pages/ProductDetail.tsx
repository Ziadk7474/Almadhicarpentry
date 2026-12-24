import { Layout } from '../components/Layout';
import { PageHeader, ProductCard } from '../components/Sections';
import { useQuote } from '../components/Quote';
import { I } from '../components/Icons';
import { PRODUCTS } from '../lib/data';
import { PRODUCT_PAGES, type ProductPage } from '../lib/pages';
import { waProduct } from '../lib/messages';

const ICONS = ['pallet', 'layers', 'ruler', 'shield'];
function Body({ pg }: { pg: ProductPage }) {
  const { open } = useQuote(); const p = PRODUCTS[pg.key];
  const others = PRODUCT_PAGES.filter(x => x.key !== pg.key).slice(0, 4);
  const pallet = p.size === 'pallet';
  return (
    <>
      <PageHeader crumb={pg.nav} eyebrow={pg.kick} title={pg.title} lead={pg.lead} img={pg.img} alt={pg.alt}>
        <div className="btns">
          <button className="btn btn-acc" type="button" onClick={() => open({ product: pg.key })}>Get a quote</button>
          <button className="btn btn-wa" type="button" onClick={() => waProduct(pg.key)}><I n="wa" />WhatsApp</button>
        </div>
      </PageHeader>
      <section className="sec white" aria-labelledby="pd-t">
        <div className="wrap pd-grid">
          <div>
            <p className="eyebrow" data-r>{p.name}</p>
            <h2 className="h2" id="pd-t" data-r>{pg.featsTitle}</h2>
            <div className="feats">
              {pg.feats.map(([t, d], i) => (
                <div key={t} data-r><span className="feat-ic"><I n={ICONS[i % 4]} /></span><p><b>{t}</b><span>{d}</span></p></div>
              ))}
            </div>
          </div>
          <aside className="pd-card" data-r>
            <h3 className="h3">Ask for a price</h3>
            <ul>
              <li><I n="check" s />Quote the same working day</li>
              <li><I n="check" s />Delivery to all seven emirates</li>
              {p.ht && <li><I n="check" s />Heat treated to ISPM-15 on request</li>}
              <li><I n="check" s />No minimum order</li>
            </ul>
            <div className="btns">
              <button className="btn btn-ink" type="button" onClick={() => open({ product: pg.key })}>Request a quote<I n="arrow" s className="arr" /></button>
              <button className="btn btn-wa" type="button" onClick={() => waProduct(pg.key)}><I n="wa" />WhatsApp</button>
            </div>
            {pallet && <a className="link" href="custom-pallets.html" style={{ marginTop: 20 }}>Need a special size? Use the pallet builder<I n="arrow" s /></a>}
          </aside>
        </div>
      </section>
      <section className="sec" aria-labelledby="gk-t">
        <div className="wrap">
          <div className="sh" data-r><div><p className="eyebrow">Good to know</p><h2 className="h2" id="gk-t">Before you order</h2></div></div>
          <div className="guide">
            {pg.guide.map(([q, a], i) => (
              <article className="guide-c" key={q} data-r style={{ transitionDelay: `${i * 80}ms` }}>
                <span className="guide-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>{q}</h3>
                <p>{a}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="sec white" aria-labelledby="more-t">
        <div className="wrap">
          <div className="sh" data-r><div><p className="eyebrow">More products</p><h2 className="h2" id="more-t">You may also need</h2></div><a className="btn btn-line btn-sm" href="products.html">All products<I n="arrow" s className="arr" /></a></div>
          <div className="pgrid four">{others.map(o => <ProductCard key={o.key} k={o.key} />)}</div>
        </div>
      </section>
    </>
  );
}

export default function ProductDetail({ slug }: { slug: string }) {
  const pg = PRODUCT_PAGES.find(p => p.slug === slug)!;
  return <Layout page={slug}><Body pg={pg} /></Layout>;
}
