import { useEffect, useRef, useState } from 'react';

/* Essential storage only; optional groups stay off until switched on. */
const KEY = 'amc-consent', VERSION = 1, MAX_AGE = 365 * 24 * 3600 * 1000;
type Consent = { v: number; t: number; analytics: boolean; marketing: boolean };
function read(): Consent | null { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && v.v === VERSION && Date.now() - v.t < MAX_AGE) return v; } catch { /* storage blocked */ } return null; }
function write(c: { analytics: boolean; marketing: boolean }) {
  const v = { v: VERSION, t: Date.now(), analytics: !!c.analytics, marketing: !!c.marketing };
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage blocked */ }
  (window as any).amcConsent = v;
  document.querySelectorAll<HTMLScriptElement>('script[type="text/plain"][data-consent]').forEach(s => {
    const g = s.getAttribute('data-consent') as 'analytics' | 'marketing';
    if (!v[g] || s.dataset.loaded) return; s.dataset.loaded = '1';
    const n = document.createElement('script'); n.src = s.getAttribute('data-src') || ''; n.async = true; document.head.appendChild(n);
  });
}
let openPanelFn: () => void = () => {};
export const openCookieSettings = () => openPanelFn();

function Switch({ on, locked, label, desc, onToggle }: { on: boolean; locked?: boolean; label: string; desc: string; onToggle?: () => void }) {
  return (
    <div className="ckp-row">
      <div><p className="ckp-n">{label}{locked && <span> Always on</span>}</p><p className="ckp-d">{desc}</p></div>
      <button type="button" className="sw" role="switch" aria-checked={on} aria-label={`${label} cookies`} disabled={locked} onClick={onToggle}><i /></button>
    </div>
  );
}

export function CookieConsent() {
  const [bar, setBar] = useState(false), [panel, setPanel] = useState(false);
  const [a, setA] = useState(false), [m, setM] = useState(false);
  const lastFocus = useRef<HTMLElement | null>(null), panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = read();
    if (c) { write(c); return; }
    /* show the notice once the visitor starts using the page, so it never covers the first view */
    const ev = ['scroll', 'pointerdown', 'keydown', 'touchstart'] as const;
    let t = 0;
    const show = () => { off(); t = window.setTimeout(() => setBar(true), 900); };
    const off = () => ev.forEach(e => window.removeEventListener(e, show));
    ev.forEach(e => window.addEventListener(e, show, { passive: true, once: true }));
    const late = window.setTimeout(show, 12000);
    return () => { off(); clearTimeout(t); clearTimeout(late); };
  }, []);
  useEffect(() => { document.documentElement.classList.toggle('ck-open', bar); }, [bar]);
  openPanelFn = () => { const c = read(); setA(!!c?.analytics); setM(!!c?.marketing); lastFocus.current = document.activeElement as HTMLElement; setPanel(true); setTimeout(() => panelRef.current?.querySelector<HTMLElement>('.ckp-x')?.focus(), 80); };
  const done = (c: { analytics: boolean; marketing: boolean }) => { write(c); setBar(false); closePanel(); };
  const closePanel = () => { setPanel(false); lastFocus.current?.focus?.(); };
  useEffect(() => {
    if (!panel) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') closePanel(); };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [panel]);
  return (
    <>
      <div className={`ck ${bar ? 'on' : ''}`} role="region" aria-label="Cookie choice" aria-hidden={!bar}>
        <p className="ck-t">Your privacy, your choice</p>
        <p className="ck-d">We only use what the site needs to work. Optional cookies stay off unless you turn them on. <a href="cookies.html">Cookie policy</a></p>
        <div className="ck-b">
          <button type="button" className="btn btn-line btn-sm" onClick={() => done({ analytics: false, marketing: false })}>Reject all</button>
          <button type="button" className="btn btn-ink btn-sm" onClick={() => done({ analytics: true, marketing: true })}>Accept all</button>
        </div>
        <button type="button" className="ck-more" onClick={openPanelFn}>Choose what to allow</button>
      </div>
      <div className={`ckp ${panel ? 'on' : ''}`} aria-hidden={!panel}>
        <div className="ckp-scrim" onClick={closePanel} />
        <div className="ckp-panel" role="dialog" aria-modal="true" aria-labelledby="ckpT" ref={panelRef}>
          <div className="ckp-head"><h2 id="ckpT">Cookie settings</h2><button type="button" className="ckp-x" aria-label="Close" onClick={closePanel}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
          <p className="ckp-lead">Choose which cookies this site may use. You can change this at any time from “Cookie settings” at the bottom of every page.</p>
          <div className="ckp-list">
            <Switch on locked label="Essential" desc="Remembers this choice. The site needs it, so it is always on." />
            <Switch on={a} label="Analytics" desc="Counts visits to see which pages help customers. Not in use today, and off unless you allow it." onToggle={() => setA(!a)} />
            <Switch on={m} label="Marketing" desc="Measures adverts. Not in use today, and off unless you allow it." onToggle={() => setM(!m)} />
          </div>
          <div className="ckp-btns">
            <button type="button" className="btn btn-line" onClick={() => done({ analytics: false, marketing: false })}>Reject all</button>
            <button type="button" className="btn btn-line" onClick={() => done({ analytics: true, marketing: true })}>Accept all</button>
            <button type="button" className="btn btn-ink" onClick={() => done({ analytics: a, marketing: m })}>Save choices</button>
          </div>
          <p className="ckp-foot"><a href="cookies.html">Cookie policy</a><a href="privacy.html">Privacy policy</a></p>
        </div>
      </div>
    </>
  );
}
