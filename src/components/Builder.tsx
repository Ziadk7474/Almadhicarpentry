import { isAr } from '../lib/i18n';
import { INK, BARS, ORANGE, WARM } from '../lib/logo';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { DELIVERY, HEAT, SIZES, PHONE_DISPLAY } from '../lib/data';
import { PRESETS, STANDARD, check, customMessage, specLines, summary, supportH, bottomOf, type Spec, type Order, type Bottom } from '../lib/spec';
import { openMail, openWa, toast } from '../lib/messages';
import { I } from './Icons';
import type { PalletView } from '../three/engine';

const clampN = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* number box with − and + buttons; the 3D view updates as you type */
function Num({ label, value, onChange, min, max, step = 10, unit = 'mm', hint }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; unit?: string; hint?: string }) {
  const [txt, setTxt] = useState(String(value));
  useEffect(() => setTxt(String(value)), [value]);
  const commit = (s: string) => { const n = Math.round(+s); if (Number.isFinite(n) && n >= min && n <= max) onChange(n); };
  const id = useId();
  return (
    <div className="nf">
      <label htmlFor={id} className="nf-l"><span>{label}</span><i className="nf-u">{unit}</i></label>
      <div className="nf-box step">
        <button type="button" aria-label={`Less ${label.toLowerCase()}`} onClick={() => onChange(clampN(value - step, min, max))} disabled={value <= min}><I n="minus" s /></button>
        <input id={id} type="number" inputMode="numeric" value={txt} min={min} max={max} step={step}
          onChange={e => { setTxt(e.target.value); commit(e.target.value); }}
          onBlur={() => { const n = Math.round(+txt); const c = Number.isFinite(n) ? clampN(n, min, max) : value; onChange(c); setTxt(String(c)); }} />
        <button type="button" aria-label={`More ${label.toLowerCase()}`} onClick={() => onChange(clampN(value + step, min, max))} disabled={value >= max}><I n="plus" s /></button>
      </div>
      {hint && <small>{hint}</small>}
    </div>
  );
}
function Count({ label, value, onChange, min, max }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number }) {
  return <Num label={label} value={value} onChange={onChange} min={min} max={max} step={1} unit="pcs" />;
}
function Seg<T extends string>({ value, onChange, items, label }: { value: T; onChange: (v: T) => void; items: [T, string, string?][]; label: string }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label} style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      {items.map(([v, t, d]) => <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}><b>{t}</b>{d && <span>{d}</span>}</button>)}
    </div>
  );
}
function Card({ n, title, children, aside }: { n: number; title: string; children: ReactNode; aside?: ReactNode }) {
  return <section className="bcard"><header><span>{n}</span><h2>{title}</h2>{aside}</header>{children}</section>;
}

/* the picture sent with the quote: the 3D view plus the parts list */
function compose(view: PalletView, s: Spec) {
  const W = 1600, H = 1240, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d')!;
  x.fillStyle = '#fbf9f5'; x.fillRect(0, 0, W, H);
  const g = x.createRadialGradient(W / 2, 470, 40, W / 2, 470, 760); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#f3eee6'); x.fillStyle = g; x.fillRect(0, 96, W, 780);
  x.drawImage(view.snapshot(W, 780, { x: 150, y: 70, w: W - 300, h: 640 }), 0, 96);
  x.fillStyle = '#1b1815'; x.fillRect(0, 0, W, 96);
  /* the real logo, warm white letters and orange boards, 60 px tall in the dark bar */
  const k = 60 / 941; x.save(); x.translate(40, 18); x.scale(k, k); x.translate(-270, -270); x.translate(0, 1483); x.scale(0.1, -0.1);
  x.fillStyle = WARM; x.fill(new Path2D(INK)); x.fillStyle = ORANGE; x.fill(new Path2D(BARS)); x.restore();
  const A = isAr(), F = A ? '"Plex Arabic", Jakarta, sans-serif' : 'Jakarta, sans-serif';
  x.fillStyle = '#c9bfb2'; x.font = `500 22px ${F}`; x.textAlign = 'right'; x.fillText(A ? `طلب طبلية بمقاس خاص  ·  ${PHONE_DISPLAY}` : `Custom pallet request  ·  ${PHONE_DISPLAY}`, W - 40, 57); x.textAlign = 'left';
  if (A) { x.direction = 'rtl'; x.textAlign = 'right'; }
  x.fillStyle = '#1b1815'; x.font = `800 44px ${F}`; x.fillText(A ? `${s.L} × ${s.W} × ${s.H} مم` : `${s.L} × ${s.W} × ${s.H} mm`, A ? W - 60 : 60, 930);
  const rows = specLines(s).filter((_, i) => i !== 1), sm = summary(s);
  rows.push([A ? 'المسامير في السطح العلوي' : 'Nails on the top deck', `${sm.nails}`]);
  x.font = `500 23px ${F}`;
  rows.forEach(([k, v], i) => {
    const col = i % 2, row = Math.floor(i / 2), X = A ? W - 60 - col * 760 : 60 + col * 760, Y = 990 + row * 62;
    x.fillStyle = '#8a8076'; x.font = `600 19px ${F}`; x.fillText(A ? k : k.toUpperCase(), X, Y);
    x.fillStyle = '#1b1815'; x.font = `600 24px ${F}`;
    let t = v; while (x.measureText(t).width > 700 && t.length > 8) t = t.slice(0, -2); if (t !== v) t = t.trimEnd() + '…';
    x.fillText(t, X, Y + 30);
  });
  return c;
}
const toBlob = (c: HTMLCanvasElement) => new Promise<Blob | null>(r => c.toBlob(b => r(b), 'image/png'));
function save(blob: Blob, name: string) {
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return true; } catch { return false; }
}

const parseSize = (t: string) => { const m = t.match(/(\d+)\s*×\s*(\d+)/); if (!m) return null; const a = +m[1] * 10, b = +m[2] * 10; return { L: Math.max(a, b), W: Math.min(a, b) }; };

export function Builder({ head }: { head?: ReactNode }) {
  const [s, setS] = useState<Spec>(STANDARD);
  const [preset, setPreset] = useState<string | null>('standard');
  const [o, setO] = useState<Order>({ qty: '', delivery: DELIVERY[0], heat: HEAT[0], notes: '', name: '', phone: '', company: '' });
  const [attach, setAttach] = useState(true), [ex, setEx] = useState(false), [dims, setDims] = useState(true), [qErr, setQErr] = useState(0), [busy, setBusy] = useState(false);
  const cv = useRef<HTMLCanvasElement>(null), ov = useRef<SVGSVGElement>(null), viewRef = useRef<PalletView | null>(null), dimsRef = useRef(true), sRef = useRef(s), qtyRef = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState(false);
  const set = (p: Partial<Spec>) => { setPreset(null); setS(x => ({ ...x, ...p })); };
  const chk = useMemo(() => check(s), [s]);
  const sum = useMemo(() => summary(s), [s]);
  const sh = supportH(s), bot = bottomOf(s);
  sRef.current = s; dimsRef.current = dims;

  /* size lines on the visible edges */
  const overlay = () => {
    const v = viewRef.current as any, svg = ov.current; if (!v || !svg) return;
    if (!dimsRef.current || v.e > 0.05) { svg.innerHTML = ''; return; }
    const sp = sRef.current, o2 = Math.max(60, Math.max(sp.L, sp.W) * 0.06);
    const sx = Math.sin(v.az) >= 0 ? 1 : -1, sz = Math.cos(v.az) >= 0 ? 1 : -1;
    const P = (x: number, y: number, z: number) => v.project(x, y, z);
    const seg = (a: any, b: any, t: string, dx: number, dy: number) => `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><line class="t" x1="${a.x}" y1="${a.y - 5}" x2="${a.x}" y2="${a.y + 5}"/><line class="t" x1="${b.x}" y1="${b.y - 5}" x2="${b.x}" y2="${b.y + 5}"/><text x="${(a.x + b.x) / 2 + dx}" y="${(a.y + b.y) / 2 + dy}" text-anchor="middle">${t}</text>`;
    svg.innerHTML =
      seg(P(-sp.L / 2, 0, sz * (sp.W / 2 + o2)), P(sp.L / 2, 0, sz * (sp.W / 2 + o2)), isAr() ? `الطول ${sp.L} مم` : `L ${sp.L} mm`, 0, 24) +
      seg(P(sx * (sp.L / 2 + o2), 0, -sp.W / 2), P(sx * (sp.L / 2 + o2), 0, sp.W / 2), isAr() ? `العرض ${sp.W} مم` : `W ${sp.W} mm`, 18 * sx, 22) +
      seg(P(-sx * (sp.L / 2 + o2), 0, sz * sp.W / 2), P(-sx * (sp.L / 2 + o2), sp.H, sz * sp.W / 2), isAr() ? `${sp.H} مم` : `H ${sp.H}`, -30 * sx, 4);
  };

  useEffect(() => {
    let view: PalletView | null = null, gone = false;
    import('../three/engine').then(({ PalletView }) => {
      if (gone || !cv.current) return;
      try {
        view = new PalletView(cv.current, {
          interactive: true, az: 0.72, pol: 1.08, onFrame: overlay,
          frame: (W, H) => { const m = W < 560; const side = m ? 58 : Math.max(70, W * 0.09), top = m ? 112 : 86, bot = m ? 44 : 70; return { x: side, y: top, w: W - 2 * side, h: H - top - bot }; }
        });
        (view as any).wheelZoom = true;
        view.setSpec(sRef.current); viewRef.current = view; setReady(true);
      } catch { /* no WebGL */ }
    });
    return () => { gone = true; view?.dispose(); viewRef.current = null; };
  }, []);
  useEffect(() => { viewRef.current?.setSpec(s); }, [s]);
  useEffect(() => { viewRef.current?.setExplode(ex ? 1 : 0); }, [ex]);
  useEffect(() => { viewRef.current?.invalidate(); }, [dims]);

  const valid = () => {
    if (chk.errors.length) { toast('Please fix the pallet design first.'); document.querySelector('.bwarn.err')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return false; }
    if (!(+o.qty > 0)) { setQErr(n => n + 1); qtyRef.current?.focus(); return false; }
    return true;
  };
  const picture = async () => { const v = viewRef.current; if (!v) return null; return toBlob(compose(v, s)); };
  const fname = `al-madhi-pallet-${s.L}x${s.W}x${s.H}.png`;
  const send = async (via: 'wa' | 'mail') => {
    if (!valid() || busy) return;
    const withPic = attach && !!viewRef.current;
    const m = customMessage(s, o, withPic);
    if (!withPic) { via === 'wa' ? openWa(m.wa) : openMail(m.subj, m.mail); return; }
    setBusy(true);
    try {
      const blob = await picture();
      if (blob) {
        const file = new File([blob], fname, { type: 'image/png' });
        const nav = navigator as any;
        if (via === 'wa' && nav.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
          try { await nav.share({ files: [file], text: m.wa }); toast('Pick WhatsApp to send the picture with your quote'); return; }
          catch (e: any) { if (e?.name === 'AbortError') return; }
        }
        const ok = save(blob, fname);
        toast(ok ? (via === 'wa' ? 'Picture saved. Attach it in the WhatsApp chat.' : 'Picture saved. Attach it to the email.') : 'The picture could not be saved here, so only the text is sent.');
      }
      via === 'wa' ? openWa(m.wa) : openMail(m.subj, m.mail);
    } finally { setBusy(false); }
  };
  const download = async () => { const b = await picture(); if (b && save(b, fname)) toast('Picture saved'); else toast('Your browser blocked the download'); };
  const applyPreset = (id: string) => { const p = PRESETS.find(x => x.id === id)!; setPreset(id); setS(p.spec); setEx(false); viewRef.current?.reset(); };
  const sizeVal = SIZES.find(t => { const z = parseSize(t); return z && z.L === s.L && z.W === s.W; }) || '';
  const bottomItems: [Bottom, string, string?][] = s.kind === 'block'
    ? [['runners', 'Boards', 'Under each row'], ['perimeter', 'Perimeter', 'Framed base'], ['none', 'None']]
    : [['deck', 'Bottom deck', 'Boards across'], ['none', 'None', 'Open base']];

  return (
    <div className="bld">
      {head && <div className="bld-head">{head}</div>}
      <div className="bld-view">
        <div className="bv">
          <canvas ref={cv} aria-label={`3D view of your pallet: ${s.L} by ${s.W} by ${s.H} millimetres. Drag to turn it.`} role="img" />
          <svg className="bv-dims" ref={ov} aria-hidden="true" />
          <div className="bv-top">
            <div className="bv-read"><b>{s.L} × {s.W} × {s.H} mm</b><span>{s.kind === 'block' ? 'Block pallet, four-way' : 'Stringer pallet, two-way'}</span></div>
            <div className="bv-tools">
              <button type="button" onClick={() => { viewRef.current?.reset(); }} aria-label="Reset view" title="Reset view"><I n="reset" s /></button>
              <button type="button" aria-pressed={ex} onClick={() => setEx(!ex)} title="Take apart"><I n="explode" s /><span>{ex ? 'Put together' : 'Take apart'}</span></button>
              <button type="button" aria-pressed={dims} onClick={() => setDims(!dims)} title="Show sizes"><I n="dims" s /><span>Sizes</span></button>
              <button type="button" onClick={download} aria-label="Save picture" title="Save picture"><I n="camera" s /></button>
            </div>
          </div>
          <div className="bv-hint"><I n="drag" s />Drag to turn{ready ? '' : ' · loading 3D'}</div>
        </div>
      </div>

      <div className="bld-panel">
        <Card n={1} title="Start from a design">
          <div className="presets">
            {PRESETS.map(p => <button key={p.id} type="button" aria-pressed={preset === p.id} onClick={() => applyPreset(p.id)}><b>{p.name}</b><span>{p.note}</span></button>)}
          </div>
        </Card>

        <Card n={2} title="Type and size">
          <Seg label="Pallet type" value={s.kind} onChange={k => set({ kind: k, bottom: k === 'block' ? 'runners' : 'none' })} items={[['block', 'Block pallet', 'Four-way entry'], ['stringer', 'Stringer pallet', 'Two-way, no blocks']]} />
          <div className="nf" style={{ marginTop: 16 }}>
            <label htmlFor="stdSize">Standard size</label>
            <span className="sel"><select id="stdSize" value={sizeVal} onChange={e => { const z = parseSize(e.target.value); if (z) set(z); }}>
              <option value="">Custom size</option>
              {SIZES.map(t => <option key={t} value={t}>{t}{t === SIZES[0] ? ' (in stock)' : ''}</option>)}
            </select><I n="chev" s /></span>
          </div>
          <div className="nf-grid three">
            <Num label="Length" value={s.L} onChange={v => set({ L: v })} min={300} max={2400} />
            <Num label="Width" value={s.W} onChange={v => set({ W: v })} min={300} max={2400} />
            <Num label="Height" value={s.H} onChange={v => set({ H: v })} min={80} max={320} step={5} />
          </div>
        </Card>

        <Card n={3} title="Top deck">
          <div className="nf-grid">
            <Count label="Top boards" value={s.topN} onChange={v => set({ topN: v })} min={2} max={20} />
            <Num label="Thickness" value={s.topT} onChange={v => set({ topT: v })} min={12} max={50} step={1} />
            <Num label="Inner board width" value={s.topW} onChange={v => set({ topW: v })} min={60} max={250} step={5} />
            <Num label="Outer board width" value={s.edgeW} onChange={v => set({ edgeW: v })} min={60} max={250} step={5} />
          </div>
        </Card>

        {s.kind === 'block' ? (
          <Card n={4} title="Cross boards and blocks">
            <div className="nf-grid">
              <Count label="Cross boards" value={s.crossN} onChange={v => set({ crossN: v })} min={2} max={6} />
              <Num label="Cross board width" value={s.crossW} onChange={v => set({ crossW: v })} min={70} max={250} step={5} hint="Blocks and bottom boards use the same width" />
              <Count label="Blocks per row" value={s.blockN} onChange={v => set({ blockN: v })} min={2} max={6} />
              <Num label="Block length" value={s.blockW} onChange={v => set({ blockW: v })} min={70} max={300} step={5} />
              <Num label="Cross board thickness" value={s.crossT} onChange={v => set({ crossT: v })} min={12} max={50} step={1} />
              <div className="nf ro"><label>Block height</label><div className="ro-v"><b>{sh} mm</b><span>From the total height</span></div></div>
            </div>
          </Card>
        ) : (
          <Card n={4} title="Stringers">
            <div className="nf-grid">
              <Count label="Stringers" value={s.strN} onChange={v => set({ strN: v })} min={2} max={7} />
              <Num label="Stringer thickness" value={s.strW} onChange={v => set({ strW: v })} min={30} max={200} step={5} />
              <Num label="Wing overhang" value={s.overhang} onChange={v => set({ overhang: v })} min={0} max={250} step={10} hint="0 for a flush pallet" />
              <div className="nf ro"><label>Stringer height</label><div className="ro-v"><b>{sh} mm</b><span>From the total height</span></div></div>
            </div>
          </Card>
        )}

        <Card n={5} title="Bottom">
          <Seg label="Bottom" value={bot} onChange={b => set({ bottom: b })} items={bottomItems} />
          {bot !== 'none' && (
            <div className="nf-grid" style={{ marginTop: 16 }}>
              {bot === 'deck' && <Count label="Bottom boards" value={s.botN} onChange={v => set({ botN: v })} min={2} max={20} />}
              {bot === 'deck' && <Num label="Board width" value={s.botW} onChange={v => set({ botW: v })} min={60} max={250} step={5} />}
              <Num label="Board thickness" value={s.botT} onChange={v => set({ botT: v })} min={12} max={50} step={1} />
            </div>
          )}
        </Card>

        <div aria-live="polite">
          {chk.errors.map(e => <p className="bwarn err" key={e}><I n="close" s />{e}</p>)}
          {chk.warns.map(e => <p className="bwarn" key={e}><I n="clock" s />{e}</p>)}
        </div>

        <section className="bsum" aria-label="Parts list">
          <div><b>{sum.top}</b><span>Top boards</span></div>
          {s.kind === 'block' ? <><div><b>{sum.cross}</b><span>Cross boards</span></div><div><b>{sum.block}</b><span>Blocks</span></div></> : <div><b>{sum.stringer}</b><span>Stringers</span></div>}
          <div><b>{sum.bottom}</b><span>Bottom boards</span></div>
          <div><b>{sum.nails}</b><span>Nails on top</span></div>
          <div className="wide"><b>{sum.vol.toFixed(3)} m³</b><span>Timber, about {Math.round(sum.kg)} kg in pine (estimate)</span></div>
        </section>

        <Card n={6} title="Your order">
          <div className="nf-grid">
            <div className={`nf ${qErr && !(+o.qty > 0) ? 'err shake' : ''}`} key={qErr}>
              <label htmlFor="bQty">Quantity</label>
              <div className="nf-box solo"><input id="bQty" ref={qtyRef} type="number" inputMode="numeric" min={1} placeholder="How many?" value={o.qty} onChange={e => setO({ ...o, qty: e.target.value })} /><em>pallets</em></div>
              {qErr > 0 && !(+o.qty > 0) && <small className="e">Please enter a quantity.</small>}
            </div>
            <div className="nf"><label htmlFor="bDel">Delivery</label><span className="sel"><select id="bDel" value={o.delivery} onChange={e => setO({ ...o, delivery: e.target.value })}>{DELIVERY.map(d => <option key={d}>{d}</option>)}</select><I n="chev" s /></span></div>
            <div className="nf full"><label htmlFor="bHeat">Heat treatment</label><span className="sel"><select id="bHeat" value={o.heat} onChange={e => setO({ ...o, heat: e.target.value })}>{HEAT.map(d => <option key={d}>{d}</option>)}</select><I n="chev" s /></span></div>
            <div className="nf full"><label htmlFor="bNotes">Notes <i>(optional)</i></label><textarea id="bNotes" value={o.notes} placeholder="Load weight, export country or required date" onChange={e => setO({ ...o, notes: e.target.value })} /></div>
          </div>
          <details className="bdet">
            <summary>Your details <i>(optional)</i><I n="chev" s /></summary>
            <div className="nf-grid">
              <div className="nf"><label htmlFor="bName">Name</label><input id="bName" className="txt" autoComplete="name" value={o.name} onChange={e => setO({ ...o, name: e.target.value })} /></div>
              <div className="nf"><label htmlFor="bPhone">Phone</label><input id="bPhone" className="txt" type="tel" autoComplete="tel" value={o.phone} onChange={e => setO({ ...o, phone: e.target.value })} /></div>
              <div className="nf full"><label htmlFor="bCo">Company</label><input id="bCo" className="txt" autoComplete="organization" value={o.company} onChange={e => setO({ ...o, company: e.target.value })} /></div>
            </div>
          </details>
          <label className="tick"><input type="checkbox" checked={attach} onChange={e => setAttach(e.target.checked)} /><span className="box"><I n="check" s /></span><span><b>Send a 3D picture with the quote</b><small>On a phone, the picture and the text go together to WhatsApp. On a computer, the picture is saved for you to attach.</small></span></label>
          <div className="bsend">
            <button className="btn btn-wa" type="button" onClick={() => send('wa')} disabled={busy}><I n="wa" /><span className="lx">Send on </span>WhatsApp</button>
            <button className="btn btn-ink" type="button" onClick={() => send('mail')} disabled={busy}><I n="mail" /><span className="lx">Send by </span><span className="lc">email</span></button>
          </div>
          <details className="bdet pv"><summary>Preview message<I n="chev" s /></summary><pre>{customMessage(s, o.qty ? o : { ...o, qty: '…' }, attach).wa.replace(/\*/g, '')}</pre></details>
        </Card>
      </div>
    </div>
  );
}
