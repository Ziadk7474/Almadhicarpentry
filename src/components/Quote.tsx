import { isAr } from '../lib/i18n';
import { createPortal } from 'react-dom';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DELIVERY, EMIRATES, HEAT, IMG, PRODUCTS, PRODUCT_KEYS, SELL_ITEMS, SIZES, type ProductKey } from '../lib/data';
import { buildMessage, openMail, openWa, type BuyFields, type Details, type SellFields } from '../lib/messages';
import { I } from './Icons';

export interface QuoteOpts { product?: ProductKey; size?: string; qty?: string; delivery?: string; sell?: boolean; }
interface Ctx { open: (o?: QuoteOpts) => void; }
const QuoteCtx = createContext<Ctx>({ open: () => {} });
export const useQuote = () => useContext(QuoteCtx);

/* ---------- the form ---------- */
function useQuoteState() {
  const [mode, setMode] = useState<'buy' | 'sell'>('buy');
  const [b, setB] = useState<BuyFields>({ product: 'new', option: PRODUCTS.new.opt!.list[0], sizeSel: SIZES[0], sizeTxt: '', qty: '', delivery: DELIVERY[0], heat: HEAT[0] });
  const [s, setS] = useState<SellFields>({ item: SELL_ITEMS[0], qty: '', location: EMIRATES[0] });
  const [d, setD] = useState<Details>({ notes: '', name: '', phone: '', company: '' });
  const [qErr, setQErr] = useState(0);
  const fill = useCallback((o: QuoteOpts = {}) => {
    setQErr(0);
    if (o.sell) { setMode('sell'); return; }
    setMode('buy');
    setB(prev => {
      let n = { ...prev };
      if (o.product && o.product !== prev.product) {
        const p = PRODUCTS[o.product];
        n = { ...n, product: o.product, option: p.opt ? p.opt.list[0] : '', sizeSel: SIZES[0], sizeTxt: '', qty: '', heat: HEAT[0] };
        setD(x => ({ ...x, notes: '' }));
      }
      if (o.size) { const p = PRODUCTS[n.product]; if (p.size === 'pallet' && SIZES.includes(o.size)) n.sizeSel = o.size; else n.sizeTxt = o.size; }
      if (o.qty) n.qty = o.qty;
      if (o.delivery) n.delivery = o.delivery;
      return n;
    });
  }, []);
  return { mode, setMode, b, setB, s, setS, d, setD, qErr, setQErr, fill };
}

type QS = ReturnType<typeof useQuoteState>;

function Field({ label, opt, children, className = '', err }: { label: string; opt?: boolean; children: ReactNode; className?: string; err?: string }) {
  return (
    <label className={`qf2 ${className} ${err ? 'err' : ''}`}>
      <span className="qf2-l">{label}{opt && <i> (optional)</i>}</span>
      {children}
      {err && <span className="qf2-e">{err}</span>}
    </label>
  );
}
function Select({ value, onChange, list, labels }: { value: string; onChange: (v: string) => void; list: string[]; labels?: string[] }) {
  return (
    <span className="qf2-sel">
      <select value={value} onChange={e => onChange(e.target.value)}>{list.map((v, i) => <option key={v} value={v}>{labels ? labels[i] : v}</option>)}</select>
      <I n="chev" />
    </span>
  );
}

export function QuoteForm({ q, inline, onClose }: { q: QS; inline?: boolean; onClose?: () => void }) {
  const { mode, setMode, b, setB, s, setS, d, setD, qErr, setQErr } = q;
  const p = PRODUCTS[b.product];
  const qtyRef = useRef<HTMLInputElement>(null);
  const msg = useMemo(() => buildMessage(mode, b, s, d), [mode, b, s, d]);
  const showSizeSel = p.size === 'pallet';
  const showSizeTxt = p.size === 'custom' || p.size === 'dims' || (showSizeSel && b.sizeSel === 'Other size');
  const fields = [!!p.opt, showSizeSel, showSizeTxt, true, true, !!p.ht];
  const lastFull = fields.filter(Boolean).length % 2 === 1;
  const lastIdx = fields.lastIndexOf(true);
  const full = (i: number) => (lastFull && i === lastIdx ? 'full' : '');
  const valid = () => {
    if (mode !== 'buy') return true;
    if (+b.qty > 0) return true;
    setQErr(n => n + 1); qtyRef.current?.focus(); return false;
  };
  const thumb = mode === 'sell' ? IMG('thumb-we-buy.webp') : IMG(`thumb-${b.product}.webp`);
  const sizeLabel = p.size === 'dims' ? 'Inner size (L × W × H)' : p.size === 'custom' ? 'Required size' : 'Your size';
  return (
    <div className="qsheet">
      <div className="qs-head">
        <img className="qs-thumb" src={thumb} alt="" />
        <div>
          <h2 id="qTitle">{mode === 'buy' ? 'Request a quote' : 'Sell to us'}</h2>
          <p>{mode === 'buy' ? p.name : 'Send photos after this message for a same-day price.'}</p>
        </div>
        {!inline && <button className="qs-x" type="button" onClick={onClose} aria-label="Close"><I n="close" /></button>}
      </div>
      <form className="qs-body" noValidate onSubmit={e => e.preventDefault()}>
        <div className="qs-seg" role="group" aria-label="Request type">
          <button type="button" aria-pressed={mode === 'buy'} onClick={() => setMode('buy')}>Buy</button>
          <button type="button" aria-pressed={mode === 'sell'} onClick={() => setMode('sell')}>Sell to us</button>
          <span className="qs-seg-pill" style={{ transform: mode === 'sell' ? (isAr() ? 'translateX(-100%)' : 'translateX(100%)') : 'none' }} />
        </div>
        {mode === 'buy' ? (
          <div className="qs-grid">
            <Field label="Product" className="full">
              <Select value={b.product} onChange={v => { const k = v as ProductKey, np = PRODUCTS[k]; setB({ ...b, product: k, option: np.opt ? np.opt.list[0] : '', sizeSel: SIZES[0], sizeTxt: '', heat: HEAT[0] }); }} list={PRODUCT_KEYS} labels={PRODUCT_KEYS.map(k => PRODUCTS[k].name)} />
            </Field>
            {p.opt && <Field label={p.opt.label} className={full(0)}><Select value={b.option} onChange={v => setB({ ...b, option: v })} list={p.opt.list} /></Field>}
            {showSizeSel && <Field label="Size" className={full(1)}><Select value={b.sizeSel} onChange={v => setB({ ...b, sizeSel: v })} list={[...SIZES, 'Other size']} labels={[...SIZES.map((x, i) => (i ? x : x + ' (standard)')), 'Other size']} /></Field>}
            {showSizeTxt && <Field label={sizeLabel} className={full(2)}><input type="text" value={b.sizeTxt} placeholder={p.size === 'dims' ? 'e.g. 120 × 80 × 60 cm' : 'e.g. 110 × 110 cm'} onChange={e => setB({ ...b, sizeTxt: e.target.value })} /></Field>}
            <Field label="Quantity" className={`${full(3)} ${qErr ? 'shake' : ''}`} err={qErr && !(+b.qty > 0) ? 'Please enter a quantity.' : undefined}>
              <span className="qf2-unit" key={qErr}><input ref={qtyRef} type="number" inputMode="numeric" min={1} placeholder="0" value={b.qty} onChange={e => setB({ ...b, qty: e.target.value })} /><em>{p.unit}</em></span>
            </Field>
            <Field label="Delivery" className={full(4)}><Select value={b.delivery} onChange={v => setB({ ...b, delivery: v })} list={DELIVERY} /></Field>
            {p.ht && <Field label="Heat treatment" className={full(5)}><Select value={b.heat} onChange={v => setB({ ...b, heat: v })} list={HEAT} /></Field>}
          </div>
        ) : (
          <div className="qs-grid">
            <Field label="What do you want to sell?" className="full"><Select value={s.item} onChange={v => setS({ ...s, item: v })} list={SELL_ITEMS} /></Field>
            <Field label="Approximate quantity"><input type="text" value={s.qty} placeholder="e.g. 200 pallets" onChange={e => setS({ ...s, qty: e.target.value })} /></Field>
            <Field label="Location"><Select value={s.location} onChange={v => setS({ ...s, location: v })} list={EMIRATES} /></Field>
          </div>
        )}
        <div className="qs-grid" style={{ marginTop: 12 }}>
          <Field label="Notes" opt className="full"><textarea value={d.notes} placeholder={mode === 'buy' ? 'Load weight, export country or required date' : 'Condition, pickup times or anything else we should know'} onChange={e => setD({ ...d, notes: e.target.value })} /></Field>
          <p className="qs-sec">Your details (optional)</p>
          <Field label="Name"><input type="text" autoComplete="name" value={d.name} onChange={e => setD({ ...d, name: e.target.value })} /></Field>
          <Field label="Phone"><input type="tel" inputMode="tel" autoComplete="tel" value={d.phone} onChange={e => setD({ ...d, phone: e.target.value })} /></Field>
          <Field label="Company" className="full"><input type="text" autoComplete="organization" value={d.company} onChange={e => setD({ ...d, company: e.target.value })} /></Field>
        </div>
        <details className="qs-pv"><summary>Preview message<I n="chev" s /></summary><pre>{msg.wa.replace(/\*/g, '')}</pre></details>
      </form>
      <div className="qs-foot">
        <div className="qs-btns">
          <button className="btn btn-wa" type="button" onClick={() => valid() && openWa(msg.wa)}><I n="wa" /><span className="lx">Send on </span>WhatsApp</button>
          <button className="btn btn-ink" type="button" onClick={() => valid() && openMail(msg.subj, msg.mail)}><I n="mail" /><span className="lx">Send by </span><span className="lc">email</span></button>
        </div>
        <span className="qs-legal">Nothing is stored on this website. Your message opens in WhatsApp or your email app, ready to send. See our <a href="privacy.html">privacy policy</a>.</span>
      </div>
    </div>
  );
}

/* ---------- provider: pop-up on every page, or the form in the page on contact ---------- */
export function QuoteProvider({ children, inlineTarget }: { children: ReactNode; inlineTarget?: string }) {
  const q = useQuoteState();
  const [isOpen, setOpen] = useState(false);
  const dlg = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLElement | null>(null);
  const open = useCallback((o?: QuoteOpts) => {
    q.fill(o);
    const host = inlineTarget ? document.getElementById(inlineTarget) : null;
    if (host) { host.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
    last.current = document.activeElement as HTMLElement; setOpen(true);
  }, [q.fill, inlineTarget]);
  const close = useCallback(() => { setOpen(false); last.current?.focus?.({ preventScroll: true }); }, []);
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    if (!isOpen) return;
    const t = setTimeout(() => dlg.current?.focus({ preventScroll: true }), 60);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab' && dlg.current) {
        const f = [...dlg.current.querySelectorAll<HTMLElement>('button,input,select,textarea,a,summary')].filter(x => x.offsetParent !== null);
        if (!f.length) return; const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    addEventListener('keydown', key); return () => { clearTimeout(t); removeEventListener('keydown', key); };
  }, [isOpen, close]);
  useEffect(() => {
    if (!inlineTarget) return;
    const qs = new URLSearchParams(location.search), pr = qs.get('product') as ProductKey | null;
    if (pr && PRODUCTS[pr]) q.fill({ product: pr, size: qs.get('size') || undefined });
    if (qs.get('sell')) q.fill({ sell: true });
  }, []);
  const ctx = useMemo(() => ({ open }), [open]);
  return (
    <QuoteCtx.Provider value={ctx}>
      {children}
      <InlineSlot q={q} target={inlineTarget} />
      {!inlineTarget && (
        <div className={`qmodal ${isOpen ? 'open' : ''}`} aria-hidden={!isOpen}>
          <div className="qm-scrim" onClick={close} />
          <div className="qm-dialog" role="dialog" aria-modal="true" aria-labelledby="qTitle" tabIndex={-1} ref={dlg}>
            <QuoteForm q={q} onClose={close} />
          </div>
        </div>
      )}
    </QuoteCtx.Provider>
  );
}

function InlineSlot({ q, target }: { q: QS; target?: string }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => { if (target) setEl(document.getElementById(target)); }, [target]);
  return el ? createPortal(<QuoteForm q={q} inline />, el) : null;
}
