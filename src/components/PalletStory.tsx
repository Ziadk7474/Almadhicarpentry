import { useEffect, useRef, useState } from 'react';
import { STANDARD, summary } from '../lib/spec';
import { useQuote } from './Quote';
import { I } from './Icons';
import type { PalletView } from '../three/engine';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
type R = { x: number; y: number; w: number; h: number };
const mixR = (a: R, b: R, t: number): R => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });

const SUM = summary(STANDARD);
type K = 'top' | 'nails' | 'cross' | 'block' | 'bottom';
/* the walk-through: one part at a time */
const STEPS: { k: K; t: string; d: string }[] = [
  { k: 'nails', t: 'Nails', d: 'Two nails go into every joint where a top board crosses a cross board.' },
  { k: 'top', t: 'Top deck', d: 'The load sits on these boards. The outer ones are usually wider than the rest.' },
  { k: 'cross', t: 'Cross boards', d: 'They join the top deck to the blocks and spread the weight along the pallet.' },
  { k: 'block', t: 'Blocks', d: 'The gaps between the blocks let forks and pallet jacks in from all four sides.' },
  { k: 'bottom', t: 'Bottom boards', d: 'As wide as the blocks, so the pallet stands flat and steady on the floor.' }
];
/* scroll positions (0 to 1 across the section) */
const S0 = 0.22, SW = 0.104;               // steps start, length of each step
const stepAt = (p: number) => (p < S0 || p >= S0 + SW * 5 ? -1 : Math.floor((p - S0) / SW));

export function PalletStory() {
  const { open } = useQuote();
  const sec = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null);
  const c0 = useRef<HTMLDivElement>(null), c1 = useRef<HTMLDivElement>(null), c2 = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), prog = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null), tags = useRef<Record<string, HTMLDivElement | null>>({});
  const [step, setStep] = useState(-1);
  const stepRef = useRef(-1);

  useEffect(() => {
    let view: PalletView | null = null, P = 0, raf = 0, gone = false, NAV = 72, MAXW = 1360;
    const readVars = () => { const cs = getComputedStyle(document.documentElement); NAV = parseFloat(cs.getPropertyValue('--nav')) || 72; MAXW = parseFloat(cs.getPropertyValue('--maxw')) || 1360; };
    readVars();
    const stacked = (W = innerWidth, H = innerHeight) => W <= 700 || (W < 1100 && H > W * 0.85);
    const edge = (W: number) => Math.max(Math.max(18, Math.min(56, W * 0.042)), (W - MAXW) / 2);
    /* element positions are read once per resize, never during scrolling (no layout work per frame) */
    let G: Record<string, { t: number; l: number; w: number; h: number }> = {};
    /* Arabic pages run right to left: the layout below is worked out as if mirrored, then flipped back */
    const RTL = document.documentElement.dir === 'rtl';
    let SW = innerWidth;
    const measure = () => {
      const m = (el: HTMLElement | null) => (el ? { t: el.offsetTop, l: el.offsetLeft, w: el.offsetWidth, h: el.offsetHeight } : { t: 0, l: 0, w: 0, h: 0 });
      SW = sec.current?.offsetWidth || innerWidth;
      G = { c0: m(c0.current), c1: m(c1.current), c2: m(c2.current), card: m(card.current) };
      if (RTL) for (const k in G) G[k] = { ...G[k], l: SW - G[k].l - G[k].w };
    };
    const key = (el: HTMLElement | null) => (el === c0.current ? 'c0' : el === c1.current ? 'c1' : el === c2.current ? 'c2' : 'card');
    const bottomOf = (el: HTMLElement | null) => { const g = G[key(el)]; return g ? g.t + g.h : 0; };
    const rightOf = (el: HTMLElement | null) => { const g = G[key(el)]; return g ? g.l + g.w : 0; };
    const TAGW = 210;

    /* where the pallet sits on screen at each stage */
    const frame = (W: number, H: number): R => {
      const r = frameM(W, H);
      return RTL ? { ...r, x: W - r.x - r.w } : r;
    };
    const frameM = (W: number, H: number): R => {
      const a = ss(0.06, 0.2, P), b = ss(0.76, 0.88, P);
      if (stacked(W, H)) {
        const mm = W <= 700, side = mm ? 14 : 60;
        const q = H - (mm ? 40 : 60), cTop = G.card?.t || H - 190;
        const hero = { x: side, y: bottomOf(c0.current) + 8, w: W - 2 * side, h: Math.max(120, q - bottomOf(c0.current) - 18) };
        const t1 = bottomOf(c1.current) + 18;
        const ex = { x: side, y: t1, w: W - 2 * side, h: Math.max(140, cTop - t1 - 36) };
        const t2 = bottomOf(c2.current) + 26;
        const end = { x: mm ? 30 : 80, y: t2, w: W - (mm ? 116 : 200), h: Math.max(140, H - t2 - 70) };
        return mixR(mixR(hero, ex, a), end, b);
      }
      const g = edge(W), cw = W - 2 * g;
      const hx = Math.max(g + cw * 0.42, rightOf(c0.current) + 10);
      const hero = { x: hx, y: NAV + 30, w: W - g - hx, h: H - NAV - 30 - 70 };
      const left = (c1.current ? rightOf(c1.current) : g + cw * 0.32) + 40;
      const ex = { x: left, y: NAV + 40, w: W - left - TAGW - g - 60, h: H - NAV - 90 };
      const l2 = (c2.current ? rightOf(c2.current) : left) + 60;
      const end = { x: l2, y: NAV + 60, w: W - l2 - g - 120, h: H - NAV - 160 };
      return mixR(mixR(hero, ex, a), end, b);
    };

    /* leader lines, part tags and size lines, drawn after every 3D frame */
    const overlay = () => {
      if (!view || !svg.current) return;
      const v = view as any, W = v.W as number, H = v.H as number, st = stepRef.current, stk = stacked(W, H);
      const vis = ss(0.17, 0.23, P) * (1 - ss(0.74, 0.79, P));
      let out = '';
      if (!stk) {
        /* desktop: every part has a tag on the right, joined to the part by a line; the active one is lit */
        const fr = frameM(W, H), x = Math.min(W - TAGW - edge(W), fr.x + fr.w + 50);
        const items = STEPS.map((s, i) => ({ s, i, a: v.visiblePoint(s.k, 1) })).filter(it => it.a);
        items.sort((p, q) => p.a.y - q.a.y);
        let last = -1e9;
        items.forEach(it => {
          const el = tags.current[it.s.k]; if (!el) return;
          const y = Math.max(it.a.y, last + 62); last = y;
          const on = it.i === st;
          el.style.opacity = String(vis * (st < 0 || on ? 1 : 0.5));
          el.style.transform = `translate(${RTL ? W - x - TAGW : x}px, ${y - 26}px)`;
          el.classList.toggle('on', on);
          if (vis > 0.02) {
            const ex = RTL ? W - x + 8 : x - 8, mx = lerp(it.a.x, ex, 0.55);
            out += `<g class="${on ? 'on' : ''}" opacity="${vis * (st < 0 || on ? 1 : 0.45)}"><path d="M${it.a.x},${it.a.y} L${mx},${y} L${ex},${y}"/><circle cx="${it.a.x}" cy="${it.a.y}" r="${on ? 5 : 3.5}"/></g>`;
          }
        });
      } else if (st >= 0 && card.current) {
        /* phone: one line from the lit part down to the caption card */
        const a = v.visiblePoint(STEPS[st].k, 1), cx = RTL ? (card.current.getBoundingClientRect().right - (sec.current?.getBoundingClientRect().left || 0)) - 42 : (G.card?.l || 0) + 42, cy = (G.card?.t || 0) - 4;
        if (a) out += `<g class="on" opacity="${vis}"><path d="M${a.x},${a.y} C${a.x},${(a.y + cy) / 2} ${cx},${(a.y + cy) / 2} ${cx},${cy}"/><circle cx="${a.x}" cy="${a.y}" r="5"/></g>`;
      }
      const dimO = ss(0.88, 0.96, P), MM = RTL ? 'مم' : 'mm';
      if (dimO > 0.01) {
        const s = STANDARD, o = 70;
        const seg = (p1: any, p2: any, label: string, off: [number, number]) => `<line class="dim" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}"/><text x="${(p1.x + p2.x) / 2 + off[0]}" y="${(p1.y + p2.y) / 2 + off[1]}" text-anchor="middle">${label}</text>`;
        const a1 = v.project(-s.L / 2, 0, s.W / 2 + o), a2 = v.project(s.L / 2, 0, s.W / 2 + o);
        const b1 = v.project(s.L / 2 + o, 0, s.W / 2), b2 = v.project(s.L / 2 + o, 0, -s.W / 2);
        const h1 = v.project(s.L / 2 + o, 0, -s.W / 2), h2 = v.project(s.L / 2 + o, s.H, -s.W / 2);
        out += `<g opacity="${dimO}">${seg(a1, a2, `${s.L} ${MM}`, [0, 24])}${seg(b1, b2, `${s.W} ${MM}`, [28, 16])}${seg(h1, h2, `${s.H} ${MM}`, [36, 4])}</g>`;
      }
      svg.current.innerHTML = out;
    };

    const apply = () => {
      raf = 0;
      const el = sec.current; if (!el) return;
      const r = el.getBoundingClientRect(), span = r.height - innerHeight;
      P = clamp(-r.top / Math.max(1, span), 0, 1);
      const stk = stacked();
      /* text hands over from one block to the next with no empty gap */
      const o0 = 1 - ss(0.06, 0.13, P), o1 = ss(0.1, 0.17, P) * (1 - ss(0.76, 0.82, P)), o2 = ss(0.8, 0.87, P), oc = ss(0.19, 0.24, P) * (1 - ss(0.74, 0.79, P));
      const set = (n: HTMLElement | null, o: number, dy: number, base = '') => { if (!n) return; n.style.opacity = String(o); n.style.transform = `${base} translateY(${dy}px)`; n.style.visibility = o < 0.01 ? 'hidden' : 'visible'; };
      set(c0.current, o0, -28 * (1 - o0));
      set(c1.current, o1, 24 * (1 - o1), stk ? '' : 'translateY(-50%)');
      set(c2.current, o2, 24 * (1 - o2), stk ? '' : 'translateY(-50%)');
      if (stk) set(card.current, oc, 24 * (1 - oc), 'translateX(-50%)');
      if (prog.current) prog.current.style.transform = `scaleY(${P})`;
      const s = stepAt(P);
      if (s !== stepRef.current) { stepRef.current = s; setStep(s); }
      if (view) {
        const v = view as any;
        if (P > 0.02 && v.spinning) view.endSpin();
        v.userK = 1 - ss(0.02, 0.12, P);                     // what the visitor turned eases back as the story starts
        el.classList.toggle('canturn', P < 0.02);
        if (v.spinning) { view.invalidate(); return; }
        const e = ss(0.08, 0.22, P) * (1 - ss(0.78, 0.9, P));
        view.setExplode(e);
        view.setFocus(s >= 0 ? STEPS[s].k : null);
        view.setAngle(0.62 + 0.66 * ss(0.06, 0.24, P) + 0.12 * ss(0.24, 0.74, P) - 0.6 * ss(0.76, 0.94, P), 1.04 + 0.2 * ss(0.08, 0.24, P) - 0.22 * ss(0.78, 0.94, P));
        view.invalidate();
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(apply); };
    const onResize = () => { readVars(); el0(); onScroll(); };
    const el0 = () => { sec.current?.classList.toggle('stack', stacked()); measure(); };
    el0(); document.fonts?.ready.then(() => { measure(); view?.invalidate(); });
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize);
    apply();
    /* the glow behind pauses when the section is off screen */
    const io = new IntersectionObserver(([e]) => sec.current?.setAttribute('data-live', String(e.isIntersecting)));
    if (sec.current) io.observe(sec.current);
    /* 3D: start once the page has loaded and the browser is free (or at the first touch or scroll),
       so the text and buttons are usable first, then fade in and bring the pallet together */
    let started = false, idle = 0;
    const kick = ['pointerdown', 'scroll', 'keydown'] as const;
    const start = () => {
      if (started || gone) return; started = true;
      kick.forEach(e => removeEventListener(e, start)); removeEventListener('load', soon);
      boot();
    };
    const soon = () => {
      const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      idle = ric ? ric(start, { timeout: 700 }) : window.setTimeout(start, 150);
    };
    const boot = () => import('../three/engine').then(({ PalletView }) => {
      if (gone || !cv.current) return;
      try {
        view = new PalletView(cv.current, { interactive: true, dragOffset: true, frame: (W, H) => frame(W, H), onFrame: overlay, az: 0.62, pol: 1.04 });
        view.setSpec(STANDARD); apply();
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches && P < 0.03) view.playSpin(3600);
        requestAnimationFrame(() => cv.current?.classList.add('on'));
      } catch { /* no WebGL: the text and buttons still work */ }
    });
    void soon; start();
    return () => { gone = true; void idle; kick.forEach(e => removeEventListener(e, start)); removeEventListener('load', soon); io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); cancelAnimationFrame(raf); view?.dispose(); };
  }, []);

  const lastStep = useRef(0);
  if (step >= 0) lastStep.current = step;
  const shown = step >= 0 ? step : lastStep.current, cur = STEPS[shown];
  const stepCard = (cls: string) => (
    <div className={`stepc ${cls}`} ref={cls === 'm' ? card : undefined} aria-live="polite">
      <div className="stepc-top"><span>{String(shown + 1).padStart(2, '0')}</span><div className="stepc-bar">{STEPS.map((s, i) => <i key={s.k} className={i <= shown ? 'on' : ''} />)}</div></div>
      <div className="stepc-body" key={cur.k}>
        <h3>{cur.t}</h3>
        <p>{cur.d}</p>
      </div>
    </div>
  );

  return (
    <section className="hs light" ref={sec} aria-labelledby="h1" data-live="true">
      <div className="hs-stick">
        <div className="dband-bg hs-glow light" aria-hidden="true"><i className="g1" /><i className="g2" /><i className="g3" /><span className="grain" /></div>
        <canvas className="hs-cv" ref={cv} role="img" aria-label="3D model of a wooden block pallet. Drag to turn it, or scroll to take it apart." />
        <div className="hs-ov" aria-hidden="true">
          <svg ref={svg} />
          {STEPS.map((s, i) => <div className="ptag" key={s.k} ref={el => { tags.current[s.k] = el; }}><em>{String(i + 1).padStart(2, '0')}</em><b>{s.t}</b></div>)}
        </div>

        <div className="hs-copy c0" ref={c0}>
          <p className="eyebrow rise">Pallet manufacturer in Sharjah since 2003</p>
          <h1 className="display rise solid" id="h1">Wooden pallets built for every load</h1>
          <p className="lead rise d2">New, used, euro and custom wooden pallets, made in our own yard and delivered to Dubai, Abu Dhabi and across the UAE.</p>
          <div className="btns rise d3">
            <a className="btn btn-acc" href="custom-pallets.html"><I n="cube" s />Build your pallet</a>
            <a className="btn btn-line" href="products.html">View products<I n="arrow" s className="arr" /></a>
          </div>
          <div className="hs-facts rise d4">
            <span><I n="calendar" s />Since 2003</span>
            <span><I n="pin" s />Own yard in Al Sajaa</span>
            <span><I n="truck" s />Delivery to all seven emirates</span>
          </div>
        </div>

        <div className="hs-copy c1" ref={c1} aria-hidden={step < 0}>
          <p className="eyebrow">Inside every pallet</p>
          <h2 className="h2">Every part has a job.</h2>
          <p className="lead hs-only-d">Keep scrolling to take a pallet apart, one part at a time.</p>
          {stepCard('d')}
        </div>
        {stepCard('m')}

        <div className="hs-copy c2" ref={c2}>
          <p className="eyebrow">Kept in stock</p>
          <h2 className="h2">Our standard 100 × 120 cm pallet, ready for urgent orders.</h2>
          <div className="hs-chips"><span>Four-way entry</span><span>ISPM-15 on request</span><span>Any size on order</span></div>
          <div className="btns">
            <a className="btn btn-acc" href="custom-pallets.html"><I n="cube" s />Build your own</a>
            <button className="btn btn-line" type="button" onClick={() => open({ product: "new", size: "100 × 120 cm" })}>Get a quote</button>
          </div>
        </div>

        <div className="hs-hint" aria-hidden="true"><I n="drag" s />Drag to turn</div>
        <div className="hs-prog" aria-hidden="true"><i ref={prog as any} /></div>
      </div>
    </section>
  );
}
