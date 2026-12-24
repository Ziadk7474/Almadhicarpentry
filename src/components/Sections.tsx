import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { EMIRATES, IMG, PHONE_DISPLAY, PHONE_TEL, PRODUCTS, type ProductKey } from '../lib/data';
import { useQuote } from './Quote';
import { productHref } from '../lib/pages';
import { I } from './Icons';
import { isAr, t } from '../lib/i18n';

/* ---------- page header: light, with an optional photo on the right ---------- */
export function PageHeader({ crumb, eyebrow, title, lead, img, alt, children }: { crumb: string; eyebrow?: string; title: string; lead?: string; img?: string; alt?: string; children?: ReactNode }) {
  return (
    <section className="ph">
      <div className={`wrap ph-grid ${img ? '' : 'solo'}`}>
        <div>
          <nav className="crumbs rise" aria-label="Breadcrumb"><a href="./">Home</a><I n="chev-r" s /><span aria-current="page">{crumb}</span></nav>
          {eyebrow && <p className="eyebrow rise">{eyebrow}</p>}
          <h1 className="display ttl" aria-label={title}>{title.split(' ').map((w, i, a) => <Fragment key={i}><span className="w" aria-hidden="true"><span style={{ animationDelay: `${0.08 + i * 0.06}s` }}>{w}</span></span>{i < a.length - 1 ? ' ' : ''}</Fragment>)}</h1>
          {lead && <p className="lead rise d2">{lead}</p>}
          {children && <div className="rise d3">{children}</div>}
        </div>
        {img && <div className="ph-img rise d2"><img src={IMG(img)} alt={alt || ''} fetchPriority="high" /></div>}
      </div>
    </section>
  );
}

/* ---------- product card ---------- */
export function ProductCard({ k }: { k: ProductKey }) {
  const { open } = useQuote(); const p = PRODUCTS[k];
  return (
    <article className="pcard" data-r>
      <a className="pcard-ph" href={productHref(k)} tabIndex={-1} aria-hidden="true"><img src={IMG(p.img)} alt="" loading="lazy" /></a>
      <div className="pcard-bd">
        <h3><a href={productHref(k)}>{p.name}</a></h3>
        <p>{p.blurb}</p>
        <div className="pcard-specs">{p.specs.map(s => <span key={s}>{s}</span>)}</div>
        <div className="pcard-acts">
          <button className="pcard-q" type="button" onClick={() => open({ product: k })}>Get a quote</button>
          <a className="pcard-more" href={productHref(k)} aria-label={`More about ${p.name}`}><I n="arrow" s /></a>
        </div>
      </div>
    </article>
  );
}

/* ---------- facts row ---------- */
export function Facts() {
  const f: [string, string][] = [['2003', 'Making pallets in Sharjah since'], ['7', 'Emirates we deliver to'], ['18', 'Standard sizes, plus any custom size'], ['Same day', 'Quotes on working days']];
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const nums = [...el.querySelectorAll<HTMLElement>('b')].filter(b => /^\d{1,3}$/.test(b.textContent || '')); /* a year is never counted up */
    if (el.getBoundingClientRect().top > innerHeight) nums.forEach(b => { const to = +(b.textContent || 0); b.dataset.to = String(to); b.textContent = String(to > 1000 ? to - 23 : 0); });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      nums.forEach(b => {
        const to = +(b.dataset.to || b.textContent || 0), from = to > 1000 ? to - 23 : 0, t0 = performance.now();
        b.dataset.to = String(to);
        const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1400), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); b.textContent = String(v); if (k < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section className="facts" aria-label="Key facts" ref={ref}>
      <div className="wrap facts-in">{f.map(([b, s]) => <div className="fact" key={s} data-r><b>{b}</b><span>{s}</span></div>)}</div>
    </section>
  );
}

/* ---------- photos from the yard, full width ---------- */
export function PhotoStrip() {
  const ph: [string, string][] = [['card-new.webp', 'New pallets'], ['step-yard-700.webp', 'Our yard'], ['card-used.webp', 'Used pallets'], ['step-truck-700.webp', 'Our trucks'], ['card-crates.webp', 'Crates'], ['card-shavings.webp', 'Wood shavings']];
  return (
    <section className="sec tight" aria-label="Photos from our yard">
      <div className="strip">{ph.map(([src, t]) => <figure key={src} className="strip-f" data-r><img src={IMG(src)} alt={t} loading="lazy" /><figcaption>{t}</figcaption></figure>)}</div>
    </section>
  );
}

/* ---------- process ---------- */
const STEPS = [
  { t: 'Wood intake', d: 'Every load is checked for moisture and rot. Wet or warped wood goes back to the supplier, not onto the saw.', img: 'step-timber-700.webp', alt: 'Timber logs before cutting' },
  { t: 'Cutting and nailing', d: 'Boards are cut to size and nailed to a set pattern for each grade, checked against the sample pallet.', img: 'quality-900.webp', alt: 'A finished wooden pallet' },
  { t: 'Load check', d: 'The first pallet of every custom run is loaded and checked before the batch is released.', img: 'step-yard-700.webp', alt: 'Finished pallets stacked in the yard' },
  { t: 'Delivery', d: 'Our own trucks deliver to all seven emirates. You can also collect from the yard.', img: 'step-truck-700.webp', alt: 'Our truck loaded with pallets' }
];
export function Process({ sand }: { sand?: boolean }) {
  return (
    <section className={`sec ${sand ? 'sand' : ''}`} aria-labelledby="proc-t">
      <div className="wrap">
        <div className="sh" data-r>
          <div><p className="eyebrow">How we work</p><h2 className="h2" id="proc-t">From timber to your truck</h2></div>
          <p className="lead">Every step happens in our own yard. Nothing is outsourced.</p>
        </div>
        <div className="steps">
          {STEPS.map((s, i) => (
            <div className="step" key={s.t} data-r style={{ transitionDelay: `${i * 0.06}s` }}>
              <div className="step-ph"><img src={IMG(s.img)} alt={s.alt} loading="lazy" /></div>
              <div className="step-tx"><small>Step {i + 1}</small><h3 className="h3">{s.t}</h3><p>{s.d}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- services ---------- */
export function Services() {
  const { open } = useQuote();
  return (
    <div className="svcs">
      <div className="svc" data-r><span className="svc-ic"><I n="pallet" /></span><h3 className="h3">Buy pallets</h3><p>New and graded used pallets, light or heavy duty. Standard sizes are ready the same or next day.</p><a className="link" href="products.html">View pallets<I n="arrow" s /></a></div>
      <div className="svc" data-r><span className="svc-ic"><I n="cube" /></span><h3 className="h3">Custom pallets</h3><p>Built to your drawing, photo or sample. Design it in 3D first, then send it to us with one tap.</p><a className="link" href="custom-pallets.html">Open the builder<I n="arrow" s /></a></div>
      <div className="svc" data-r><span className="svc-ic"><I n="cycle" /></span><h3 className="h3">We buy pallets</h3><p>We buy used pallets, timber, offcuts and dunnage, and pay cash on collection.</p><button className="link" type="button" onClick={() => open({ sell: true })}>Sell to us<I n="arrow" s /></button></div>
    </div>
  );
}

/* ---------- sell to us ---------- */
export function SellBand({ steps = true }: { steps?: boolean }) {
  const { open } = useQuote();
  return (
    <section className="sec" aria-labelledby="sell-t">
      <div className="wrap">
        <div className="sell" data-r>
          <div className="sell-tx">
            <p className="eyebrow">We also buy</p>
            <h2 className="h2" id="sell-t">Selling used pallets or timber?</h2>
            <p className="lead" style={{ marginTop: 16 }}>We buy used pallets, timber, offcuts and dunnage. Send us photos for a same-day price. We collect and pay in cash.</p>
            <div className="btns">
              <button className="btn btn-wa" type="button" onClick={() => open({ sell: true })}><I n="wa" />Sell to us</button>
              <a className="btn btn-line" href={PHONE_TEL}><I n="phone" s />{PHONE_DISPLAY}</a>
            </div>
          </div>
          <div className="sell-ph"><img src={IMG('we-buy-1400.webp')} alt="Stacks of used pallets in our yard" loading="lazy" /></div>
        </div>
        {steps && (
          <div className="sell-steps">
            {[['Step 1', 'Send a photo', 'Call or WhatsApp us a photo and a rough quantity: pallets, timber or a mixed lot.'], ['Step 2', 'We quote a price', 'The same working day, based on condition and amount. No obligation to accept.'], ['Step 3', 'Cash on pickup', 'Our truck collects and our team loads it. You are paid before the truck leaves.']].map(([n, t, d]) => (
              <div className="sell-step" key={t} data-r><small>{n}</small><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- closing band: dark, grainy orange glow, the emirates take turns ----------
   The glow is plain CSS gradients moved with transform, and the grain is one small picture,
   so it stays smooth on slow phones. It pauses when it is off screen. */
export function CTA() {
  const { open } = useQuote();
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(0), [live, setLive] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: '100px' });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setI(x => (x + 1) % EMIRATES.length), 2300);
    return () => clearInterval(t);
  }, [live]);
  const name = EMIRATES[i];
  return (
    <section className="dband" ref={ref} data-live={live} aria-labelledby="cta-t">
      <div className="dband-bg" aria-hidden="true"><i className="g1" /><i className="g2" /><i className="g3" /><span className="grain" /></div>
      <div className="wrap dband-in">
        <p className="dband-k">Get a quote</p>
        <h2 className="dband-h" id="cta-t">
          <span>Delivered to</span>
          <span className="dband-rot" aria-hidden="true"><span className="word" key={name}>{isAr()
            /* Arabic letters join, so the whole name comes in as one piece */
            ? <span className="whole">{t(name)}</span>
            : [...name].map((c, j) => <span key={j} style={{ animationDelay: `${j * 0.024}s` }}>{c === ' ' ? '\u00a0' : c}</span>)}</span></span>
          <span className="sr">all seven emirates</span>
        </h2>
        <p className="dband-l">Send us the size, the quantity and the load it will carry. We will send the price the same working day.</p>
        <div className="dband-b">
          <button className="btn btn-cream" type="button" onClick={() => open()}>Get a quote<I n="arrow" s className="arr" /></button>
          <a className="btn btn-glass" href={PHONE_TEL}><I n="phone" s />{PHONE_DISPLAY}</a>
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
export const FAQS: [string, string][] = [
  ['What sizes can you make?', 'Any size. We keep our standard 100 × 120 cm pallet in stock. For other sizes, use the pallet builder, or send us a drawing, a photo or a sample pallet.'],
  ['How much weight can a pallet carry?', 'It depends on the build. Tell us the load weight and what it is, and we will choose the boards and blocks to suit. This is why every order is quoted individually.'],
  ['Do you heat treat pallets for export?', 'Yes. Heat treated pallets with the ISPM-15 stamp are available on request. Tell us the destination country and we will confirm the stamp and certificate.'],
  ['How soon can you deliver?', 'Standard sizes are usually ready the same or next day. For custom orders, we confirm the delivery date with the quote.'],
  ['Is there a minimum order?', 'No. Small orders are welcome, and the price per unit goes down as the quantity goes up.']
];
export function FAQ() {
  const [o, setO] = useState<number | null>(0);
  return (
    <div className="faq">
      {FAQS.map(([q, a], i) => (
        <div className={`qa ${o === i ? 'open' : ''}`} key={q}>
          <button type="button" aria-expanded={o === i} onClick={() => setO(o === i ? null : i)}>{q}<span className="pm" /></button>
          <div className="ans"><div><p>{a}</p></div></div>
        </div>
      ))}
    </div>
  );
}

/* ---------- our regular customers ---------- */
const CUSTOMERS = [
  { k: 'consent', logo: 'consent.svg', w: 400, h: 178, name: 'Consent FZCO', alt: 'Consent FZCO logo', tag: '20 years, five branches',
    short: 'Consent FZCO has bought its pallets from us for 20 years, for all five of its branches. A partnership built on steady supply and trust.',
    long: 'Consent FZCO has ordered from us for 20 years, and today we supply all five of its branches. That kind of trust is earned one delivery at a time: the right pallets, on the agreed day, every time.' },
  { k: 'total', logo: 'totalenergies.webp', w: 720, h: 524, name: 'TotalEnergies Marketing Middle East FZE', alt: 'TotalEnergies logo', tag: 'Global energy company',
    short: 'TotalEnergies Marketing Middle East FZE orders from us regularly, and we are proud of a very good working relationship built on supply they can count on.',
    long: 'TotalEnergies Marketing Middle East FZE, part of TotalEnergies, one of the world\u2019s major energy companies, orders from us regularly. We value a very good business relationship with their team, built on clear quotes and reliable delivery.' },
  { k: 'sharlu', logo: 'sharlu.webp', w: 640, h: 653, name: 'Sharjah National Lube Oil Co. LLC (Sharlu)', alt: 'Sharlu logo', tag: 'UAE lubricants maker since 1975',
    short: 'Sharjah National Lube Oil Co. LLC, known as Sharlu, is a regular customer and a business relationship we value highly.',
    long: 'Sharjah National Lube Oil Co. LLC, known as Sharlu, has made lubricants in the UAE since 1975. It is a regular customer, and a relationship we value highly.' },
];
export function Customers({ detail = false }: { detail?: boolean }) {
  return (
    <section className={`sec cust${detail ? ' white' : ''}`} aria-labelledby="cust-t">
      <div className="wrap">
        <div className="sh" data-r>
          <div>
            <p className="eyebrow">{detail ? 'Our customers' : 'Trusted by'}</p>
            <h2 className="h2" id="cust-t">{detail ? 'The companies that keep coming back' : 'Regular customers, long relationships'}</h2>
            <p className="lead">{detail ? 'Most of our work comes from customers who order again and again. These are three of the biggest, and we are proud of every one of these relationships.' : 'Some of the best known companies in the UAE have relied on our pallets for years.'}</p>
          </div>
        </div>
        <div className={`cust-grid${detail ? ' rows' : ''}`}>
          {CUSTOMERS.map((c, i) => (
            <article className={`cust-c c-${c.k}`} key={c.k} data-r style={{ transitionDelay: `${i * 110}ms` }}>
              <div className="cust-logo"><img src={IMG(c.logo)} alt={c.alt} width={c.w} height={c.h} loading="lazy" decoding="async" /></div>
              <div className="cust-tx">
                <p className="cust-tag">{c.tag}</p>
                <h3>{c.name}</h3>
                <p>{detail ? c.long : c.short}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="cust-more" data-r>{detail ? 'We also supply many other businesses across the UAE, from small workshops to large warehouses.' : 'We also supply many other businesses across the UAE.'}</p>
      </div>
    </section>
  );
}

/* ---------- a short, gentle guide to choosing a pallet ---------- */
export function PalletGuide() {
  const items: [string, string, string][] = [
    ['ruler', 'The size', '100 × 120 cm is the size used most in the UAE. Euro pallets are 80 × 120 cm. Any other size can be made to order.'],
    ['layers', 'How it is lifted', 'Block pallets take forks from all four sides. Stringer pallets take them from two.'],
    ['shield', 'Where it is going', 'Wooden pallets for export need ISPM-15 heat treatment and a stamp. Plastic pallets do not.'],
  ];
  return (
    <section className="sec tight" aria-labelledby="pg-t">
      <div className="wrap">
        <div className="sh" data-r><div><p className="eyebrow">A quick guide</p><h2 className="h2" id="pg-t">Choosing the right pallet</h2>
          <p className="lead">Three questions decide most orders. If you are not sure, tell us what you are moving and we will suggest the build.</p></div></div>
        <div className="pguide">
          {items.map(([ic, t, d], i) => (
            <div className="pguide-c" key={t} data-r style={{ transitionDelay: `${i * 90}ms` }}>
              <span className="feat-ic"><I n={ic} /></span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
