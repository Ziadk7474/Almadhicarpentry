import { useEffect, useRef, useState, type ReactNode } from 'react';
import { EMAIL, HOURS, INSTAGRAM, MAPS, NAV, PHONE_DISPLAY, PHONE_TEL, CO, IMG, PRODUCTS } from '../lib/data';
import { PRODUCT_PAGES } from '../lib/pages';
import { openMail, openWa, setToast, waGeneral } from '../lib/messages';
import { Brand, I, Sprite } from './Icons';
import { QuoteProvider, useQuote } from './Quote';
import { CookieConsent, openCookieSettings } from './Cookies';
import { CTA } from './Sections';
import { isAr } from '../lib/i18n';

/* reveal on scroll: whatever is already on screen stays visible, the rest fades in once */
function useReveal() {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('[data-r]')];
    const vh = innerHeight;
    els.forEach(el => { if (el.getBoundingClientRect().top < vh * 0.95) el.classList.add('in'); });
    document.documentElement.classList.add('r-on');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => { if (!el.classList.contains('in')) io.observe(el); });
    return () => io.disconnect();
  }, []);
}

function Toast() {
  const [t, setT] = useState(''); const [on, setOn] = useState(false); const tm = useRef(0);
  useEffect(() => { setToast(x => { setT(x); setOn(true); clearTimeout(tm.current); tm.current = window.setTimeout(() => setOn(false), 3200); }); }, []);
  return <div className={`toast ${on ? 'show' : ''}`} role="status" aria-live="polite"><I n="check" s />{t}</div>;
}

export const MEGA = [
  { href: 'custom-pallets.html', t: 'Pallet builder', d: 'Design your own pallet in 3D', img: 'thumb-custom.webp' },
  ...PRODUCT_PAGES.map(p => ({ href: `${p.slug}.html`, t: PRODUCTS[p.key].name, d: PRODUCTS[p.key].blurb, img: `thumb-${p.key}.webp` })),
  { href: 'we-buy.html', t: 'We buy pallets', d: 'Cash on collection', img: 'thumb-we-buy.webp' }
];
const PRODUCT_PAGE_KEYS = ['products', 'custom-pallets', 'we-buy', ...PRODUCT_PAGES.map(p => p.slug)];

function Nav({ page }: { page: string }) {
  const [mega, setMega] = useState(false), [sub, setSub] = useState(false);
  const megaT = useRef(0);
  const showMega = () => { clearTimeout(megaT.current); setMega(true); };
  const hideMega = () => { clearTimeout(megaT.current); megaT.current = window.setTimeout(() => setMega(false), 160); };
  const isProd = PRODUCT_PAGE_KEYS.includes(page);
  const { open } = useQuote();
  const [solid, setSolid] = useState(false), [menu, setMenu] = useState(false);
  useEffect(() => {
    let tick = false;
    const on = () => {
      if (tick) return; tick = true;
      requestAnimationFrame(() => { setSolid(scrollY > 20); tick = false; });
    };
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => { document.body.style.overflow = menu ? 'hidden' : ''; document.documentElement.classList.toggle('menu-open', menu); }, [menu]);
  return (
    <>
      <header className={`nav${solid || menu ? ' solid' : ''}`}>
        <div className="wrap nav-in">
          <Brand />
          <nav className="nav-links" aria-label="Main">
            {NAV.map(n => n.key === 'products' ? (
              <a key={n.key} href={n.href} aria-current={isProd ? 'page' : undefined} aria-haspopup="true" aria-expanded={mega}
                onMouseEnter={showMega} onMouseLeave={hideMega} onFocus={showMega}
                onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); showMega(); setTimeout(() => document.querySelector<HTMLElement>('.mega a')?.focus(), 30); } if (e.key === 'Escape') setMega(false); }}>
                {n.label}<I n="chev" s className="nav-chev" />
              </a>
            ) : <a key={n.key} href={n.href} aria-current={n.key === page ? 'page' : undefined} onMouseEnter={hideMega}>{n.label}</a>)}
            <a href="assets/brochure.pdf" target="_blank" rel="noopener">Brochure</a>
          </nav>
          <div className="nav-r">
            <a className="nav-lang" href={langHref(page)} hrefLang={isAr() ? 'en' : 'ar'} lang={isAr() ? 'en' : 'ar'} aria-label={isAr() ? 'English version' : 'النسخة العربية'}><I n="globe" s />{isAr() ? 'English' : 'العربية'}</a>
            <a className="nav-ic" href={PHONE_TEL} aria-label={`Call ${PHONE_DISPLAY}`}><I n="phone" s /></a>
            <button className="btn btn-acc btn-sm nav-cta" type="button" onClick={() => open()}>Get a quote</button>
            <button className={`nav-burger ${menu ? 'x' : ''}`} type="button" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}><i /><i /></button>
          </div>
        </div>
        <div className={`mega ${mega ? 'open' : ''}`} onMouseEnter={showMega} onMouseLeave={hideMega} onKeyDown={e => { if (e.key === 'Escape') setMega(false); }}>
          <div className="mega-in">
            <div className="mega-grid">
              {MEGA.map(m => (
                <a key={m.href} href={m.href} className="mega-item" aria-current={page === m.href.replace('.html', '') ? 'page' : undefined} onBlur={e => { if (!e.currentTarget.closest('.mega')?.contains(e.relatedTarget as Node)) setMega(false); }}>
                  <img src={IMG(m.img)} alt="" loading="lazy" width="52" height="52" /><span><b>{m.t}</b><em>{m.d}</em></span>
                </a>
              ))}
            </div>
            <a className="mega-all" href="products.html">All products<I n="arrow" s /></a>
          </div>
        </div>
      </header>
      <div className={`sheet ${menu ? 'open' : ''}`} aria-hidden={!menu} inert={!menu ? true : undefined}>
        <nav aria-label="Mobile">
          {NAV.map(n => n.key === 'products' ? (
            <div key={n.key} className={`sheet-group ${sub ? 'open' : ''}`}>
              <button type="button" className="sheet-link" aria-expanded={sub} onClick={() => setSub(!sub)}>{n.label}<I n="chev" /></button>
              <div className="sheet-sub"><div>
                {MEGA.map(m => <a key={m.href} href={m.href} onClick={() => setMenu(false)}><img src={IMG(m.img)} alt="" loading="lazy" width="40" height="40" />{m.t}</a>)}
                <a href="products.html" onClick={() => setMenu(false)}>All products<I n="arrow" s /></a>
              </div></div>
            </div>
          ) : (
            <a key={n.key} className="sheet-link" href={n.href} aria-current={n.key === page ? 'page' : undefined} onClick={() => setMenu(false)}>{n.label}<I n="arrow" /></a>
          ))}
          <a className="sheet-link" href="faq.html">FAQ<I n="arrow" /></a>
          <a className="sheet-link" href="assets/brochure.pdf" target="_blank" rel="noopener">Brochure<I n="download" /></a>
          <a className="sheet-link sheet-lang" href={langHref(page)} hrefLang={isAr() ? 'en' : 'ar'} lang={isAr() ? 'en' : 'ar'}>{isAr() ? 'English' : 'العربية'}<I n="globe" /></a>
        </nav>
        <div className="sheet-foot">
          <button className="btn btn-acc" type="button" onClick={() => { setMenu(false); open(); }}>Get a quote</button>
          <a className="btn btn-line" href={PHONE_TEL}><I n="phone" s />Call us</a>
        </div>
      </div>
    </>
  );
}

/* the same page in the other language */
const langHref = (page: string) => {
  const file = page === 'index' || page === '404' ? '' : `${page}.html`;
  return isAr() ? `../${file}` : `ar/${file}`;
};

function Footer() {
  const [msg, setMsg] = useState(''), [err, setErr] = useState(false);
  const send = (via: 'wa' | 'mail') => {
    const v = msg.trim(); setErr(!v); if (!v) return;
    if (isAr()) { via === 'wa' ? openWa(`مرحبًا منجرة الماضي،\n\n${v}`) : openMail('استفسار من الموقع', `السادة فريق منجرة الماضي المحترمين،\n\n${v}\n\nمع خالص التحية`); return; }
    via === 'wa' ? openWa(`Hello ${CO},\n\n${v}`) : openMail('Website enquiry', `Dear ${CO} team,\n\n${v}\n\nKind regards`);
  };
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand">
            <Brand />
            <p>Wooden pallet manufacturer and supplier in Al Sajaa, Sharjah, since 2003. New, used, euro, heavy duty and custom pallets, with ISPM-15 heat treatment on request.</p>
            <p className="foot-areas">Delivering pallets to Sharjah, Dubai, Abu Dhabi, Ajman, Umm Al Quwain, Ras Al Khaimah and Fujairah.</p>
            <div className="socials">
              <a href={INSTAGRAM} target="_blank" rel="noopener" aria-label="Instagram"><I n="insta" /></a>
              <button type="button" onClick={waGeneral} aria-label="WhatsApp"><I n="wa" /></button>
              <a href={`mailto:${EMAIL}`} aria-label="Email"><I n="mail" /></a>
            </div>
          </div>
          <div>
            <h2 className="foot-h">Products</h2>
            <ul className="foot-list">{MEGA.map(m => <li key={m.href}><a href={m.href}>{m.t}</a></li>)}</ul>
          </div>
          <div>
            <h2 className="foot-h">Company</h2>
            <ul className="foot-list">
              <li><a href="about.html">About us</a></li><li><a href="delivery.html">Delivery</a></li><li><a href="faq.html">FAQ</a></li><li><a href="contact.html">Contact</a></li><li><a href="assets/brochure.pdf" target="_blank" rel="noopener">Brochure</a></li>
            </ul>
          </div>
          <div>
            <h2 className="foot-h">Contact</h2>
            <ul className="foot-list contact">
              <li><a href={PHONE_TEL}><I n="phone" s /><span><b>{PHONE_DISPLAY}</b><small>Phone and WhatsApp</small></span></a></li>
              <li><a href={`mailto:${EMAIL}`}><I n="mail" s /><span><b>{EMAIL}</b><small>Email</small></span></a></li>
              <li><a href={MAPS} target="_blank" rel="noopener"><I n="pin" s /><span><b>Al Sajaa Industrial Area</b><small>Sharjah, UAE</small></span></a></li>
              <li><span className="row"><I n="clock" s /><span><b>{HOURS}</b><small>Closed on Sunday</small></span></span></li>
            </ul>
          </div>
        </div>
        <div className={`foot-msg ${err ? 'err' : ''}`}>
          <label htmlFor="footMsg">Send us a message</label>
          <textarea id="footMsg" placeholder="How can we help?" value={msg} onChange={e => { setMsg(e.target.value); if (e.target.value.trim()) setErr(false); }} />
          <div className="foot-msg-b">
            <button className="btn btn-wa" type="button" onClick={() => send('wa')}><I n="wa" s />WhatsApp</button>
            <button className="btn btn-white" type="button" onClick={() => send('mail')}><I n="mail" s />Email</button>
          </div>
        </div>
        <div className="foot-bot">
          <span>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> Al Madhi Carpentry. All rights reserved.</span>
          <nav aria-label="Legal"><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="cookies.html">Cookies</a><a href="accessibility.html">Accessibility</a><button type="button" onClick={openCookieSettings}>Cookie settings</button></nav>
        </div>
      </div>
    </footer>
  );
}

/* phone-only bar: appears after the first screen, hides again when the footer is in view */
function Dock() {
  const { open } = useQuote(); const [show, setShow] = useState(false);
  useEffect(() => {
    let footIn = false, tick = false;
    const foot = document.querySelector('footer');
    const upd = () => { const h = document.querySelector<HTMLElement>('.hs'); setShow(scrollY > (h ? h.offsetHeight - innerHeight * 0.3 : innerHeight * 0.6) && !footIn); };
    const io = new IntersectionObserver(([e]) => { footIn = e.isIntersecting; upd(); });
    if (foot) io.observe(foot);
    const on = () => { if (tick) return; tick = true; requestAnimationFrame(() => { upd(); tick = false; }); };
    on(); addEventListener('scroll', on, { passive: true });
    return () => { removeEventListener('scroll', on); io.disconnect(); };
  }, []);
  return (
    <div className={`dock ${show ? 'show' : ''}`} aria-hidden={!show}>
      <a href={PHONE_TEL} tabIndex={show ? 0 : -1}><I n="phone" s />Call</a>
      <button className="wa" type="button" onClick={waGeneral} tabIndex={show ? 0 : -1}><I n="wa" s />WhatsApp</button>
      <button className="main" type="button" onClick={() => open()} tabIndex={show ? 0 : -1}>Get a quote</button>
    </div>
  );
}

export function Layout({ page, children, inlineQuote }: { page: string; children: ReactNode; inlineQuote?: string }) {
  useReveal();
  /* slower phones: keep the glow still, everything else works the same */
  useEffect(() => { const n = navigator as any; if ((n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4) || n.connection?.saveData) document.documentElement.classList.add('low'); }, []);
  return (
    <QuoteProvider inlineTarget={inlineQuote}>
      <a className="skip" href="#main" onClick={e => { const m = document.getElementById('main'); if (m) { e.preventDefault(); m.setAttribute('tabindex', '-1'); m.focus(); m.scrollIntoView(); } }}>Skip to content</a>
      <Sprite />
      <Nav page={page} />
      <main id="main">{children}<CTA /></main>
      <Footer />
      {page !== 'custom-pallets' && page !== 'contact' && <Dock />}
      <Toast />
      <CookieConsent />
    </QuoteProvider>
  );
}
