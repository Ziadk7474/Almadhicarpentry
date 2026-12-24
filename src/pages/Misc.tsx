import { Layout } from '../components/Layout';
import { Customers, FAQ, PageHeader, Process, SellBand } from '../components/Sections';
import { Builder } from '../components/Builder';
import { UaeMap } from '../components/UaeMap';
import { I } from '../components/Icons';
import { EMAIL, HOURS, IMG, MAPS, PHONE_DISPLAY, PHONE_TEL } from '../lib/data';
import { waGeneral } from '../lib/messages';

/* ---------- pallet builder ---------- */
export function CustomPallets() {
  return (
    <Layout page="custom-pallets">
      <section className="sec bld-sec" aria-label="Pallet builder">
        <div className="wrap">
          <Builder head={<>
            <nav className="crumbs rise" aria-label="Breadcrumb"><a href="./">Home</a><I n="chev-r" s /><a href="products.html">Products</a><I n="chev-r" s /><span aria-current="page">Pallet builder</span></nav>
            <h1 className="display rise d1">Build your pallet</h1>
            <p className="lead rise d2">Set the size, the boards and the base. The 3D pallet changes as you type. When it looks right, send it to us with the parts list and a picture.</p>
          </>} />
        </div>
      </section>
    </Layout>
  );
}

/* ---------- we buy ---------- */
export function WeBuy() {
  return (
    <Layout page="we-buy">
      <PageHeader crumb="We buy pallets" eyebrow="We also buy" title="We buy used pallets and wood" lead="Used pallets in any grade, new or used timber, offcuts and dunnage. From a few pieces to a full warehouse clearance, anywhere in the UAE." img="we-buy-1400.webp" alt="Stacks of used pallets in our yard">
        <div className="btns"><button className="btn btn-wa" type="button" onClick={waGeneral}><I n="wa" />Send us photos</button><a className="btn btn-line" href={PHONE_TEL}><I n="phone" s />{PHONE_DISPLAY}</a></div>
      </PageHeader>
      <SellBand />
    </Layout>
  );
}

/* ---------- delivery ---------- */
export function Delivery() {
  const times: [string, string][] = [['Sharjah and Ajman', 'Same or next day'], ['Dubai and Umm Al Quwain', 'Next day'], ['Ras Al Khaimah and Fujairah', '1 to 2 days'], ['Abu Dhabi and Al Ain', 'About 2 days']];
  return (
    <Layout page="delivery">
      <PageHeader crumb="Delivery" eyebrow="Delivery" title="Delivered to all seven emirates" lead="Every order is delivered on our own trucks from our yard in Al Sajaa, Sharjah. Collection from the yard is also available." img="step-truck-700.webp" alt="Our truck loaded with new pallets" />
      <section className="sec tight" aria-labelledby="del-t"><div className="wrap"><UaeMap /></div></section>
      <section className="sec tight" aria-labelledby="times-t">
        <div className="wrap two">
          <div data-r><p className="eyebrow">Delivery times</p><h2 className="h2" id="times-t">How long it takes</h2><p className="lead" style={{ marginTop: 16 }}>Delivery is priced on distance and load size. Collecting from the yard costs less if you have your own truck.</p></div>
          <dl className="times" data-r>{times.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </div>
      </section>
    </Layout>
  );
}

/* ---------- FAQ ---------- */
export function FaqPage() {
  return (
    <Layout page="faq">
      <PageHeader crumb="FAQ" eyebrow="FAQ" title="Before you order" lead="Short answers to the questions we hear most. Anything else, ask us on WhatsApp or call the yard." />
      <section className="sec tight" aria-label="Questions and answers">
        <div className="wrap faq-g">
          <div data-r>
            <h2 className="h2">Still have a question?</h2>
            <p className="lead" style={{ marginTop: 14 }}>Talk to the people in the yard.</p>
            <div className="btns" style={{ marginTop: 24 }}>
              <button className="btn btn-wa" type="button" onClick={waGeneral}><I n="wa" />WhatsApp</button>
              <a className="btn btn-line" href={PHONE_TEL}><I n="phone" s />{PHONE_DISPLAY}</a>
            </div>
          </div>
          <div data-r><FAQ /></div>
        </div>
      </section>
    </Layout>
  );
}

/* ---------- about ---------- */
export function About() {
  return (
    <Layout page="about">
      <PageHeader crumb="About" eyebrow="About us" title="Making pallets in Sharjah since 2003" lead="Pallets in every grade, size and quality since 2003, and wood shavings since October 2025. All from one yard in Al Sajaa, Sharjah." img="step-yard-700.webp" alt="Finished pallets stacked in our yard">
        <div className="ph-facts"><span><I n="calendar" s />Since 2003</span><span><I n="truck" s />7 emirates</span><span><I n="pallet" s />Cut and nailed in-house</span></div>
      </PageHeader>
      <section className="sec white" aria-labelledby="who-t">
        <div className="wrap two">
          <div data-r><p className="eyebrow">Who we are</p><h2 className="h2" id="who-t">Built on trust, delivered on time</h2></div>
          <div data-r>
            <p className="lead">Al Madhi Carpentry started in 2003 in the Al Sajaa Industrial Area, Sharjah. For twenty years the work was pallets and nothing else. In October 2025 we added wood shavings from the same saws.</p>
            <p className="lead" style={{ marginTop: 16 }}>We have never been a trading company. Every new pallet is cut, nailed and stacked by our own people in our own yard. That is why we can give a real finish date and stand behind it.</p>
          </div>
        </div>
        <div className="wrap mv">
          <div data-r><h3>Our mission</h3><p>Make the right pallet for the load, at a price the customer can repeat next month.</p></div>
          <div data-r><h3>Our vision</h3><p>A yard where nothing is wasted. Old pallets become boards, boards become pallets, and what the saw takes off becomes bedding.</p></div>
        </div>
      </section>
      <section className="sec" aria-labelledby="founder-t">
        <div className="wrap">
          <div className="founder" data-r>
            <img src={IMG('founder-700.webp')} alt="Bilal Ahmed, founder of Al Madhi Carpentry" loading="lazy" decoding="async" width="700" height="1024" />
            <div className="founder-tx">
              <span className="fq" aria-hidden="true">&ldquo;</span>
              <p className="eyebrow" id="founder-t">Message from the founder</p>
              <blockquote>Every pallet carries our name.</blockquote>
              <p>When I started Al Madhi Carpentry in 2003, it was a small yard with one rule: every pallet had to be one our customers could rely on.</p>
              <p>More than twenty years later, that rule has not changed. Whether it is one custom pallet or a large shipment, it leaves our yard with our name on it. I am grateful to every customer, supplier and member of our team who has been part of this.</p>
              <div className="fsig"><div><b>Bilal Ahmed</b><span>Founder, Al Madhi Carpentry</span></div><em className="fbadge">Since 2003</em></div>
            </div>
          </div>
        </div>
      </section>
      <Customers detail />
      <Process sand />
    </Layout>
  );
}

/* ---------- contact ---------- */
export function Contact() {
  const cards = [
    { ic: 'phone', s: 'Phone', b: PHONE_DISPLAY, e: HOURS, href: PHONE_TEL },
    { ic: 'wa', s: 'WhatsApp', b: PHONE_DISPLAY, e: 'Photos and drawings welcome', wa: true },
    { ic: 'mail', s: 'Email', b: EMAIL, href: `mailto:${EMAIL}` },
    { ic: 'pin', s: 'Yard', b: 'Al Sajaa Industrial Area, Sharjah', e: 'Get directions', href: MAPS, ext: true }
  ];
  return (
    <Layout page="contact" inlineQuote="quoteForm">
      <PageHeader crumb="Contact" eyebrow="Contact us" title="Talk to the people who build the pallets" lead="Requests received before 6 pm on a working day are priced the same day." />
      <section className="sec tight" aria-label="Contact details and quote form">
        <div className="wrap cgrid">
          <div className="ccards">
            {cards.map(c => c.wa
              ? <button key={c.s} type="button" className="ccard" onClick={waGeneral} data-r><span className="ic wa"><I n={c.ic} /></span><span><small>{c.s}</small><b>{c.b}</b><em>{c.e}</em></span></button>
              : <a key={c.s} className="ccard" href={c.href} {...(c.ext ? { target: '_blank', rel: 'noopener' } : {})} data-r><span className="ic"><I n={c.ic} /></span><span><small>{c.s}</small><b>{c.b}</b>{c.e && <em>{c.e}</em>}</span></a>)}
            <div className="ccard-note" data-r><I n="clock" s /><span>Mon to Sat, 6 am to 6 pm. Closed on Sunday. See <a href="delivery.html">delivery times</a> and the <a href="faq.html">FAQ</a>.</span></div>
          </div>
          <div className="qcard" id="quoteForm" />
        </div>
      </section>
    </Layout>
  );
}

/* ---------- 404 ---------- */
export function NotFound() {
  return (
    <Layout page="404">
      <section className="nf404">
        <div>
          <p className="eyebrow">Error 404</p>
          <h1 className="display">This page could not be found</h1>
          <p className="lead">The link may be old, or the page may have moved. Everything is still here.</p>
          <div className="btns"><a className="btn btn-acc" href="./">Go to the home page</a><a className="btn btn-line" href="products.html">View products</a></div>
        </div>
      </section>
    </Layout>
  );
}
