import { useEffect, useRef, useState } from 'react';
import geo from '../lib/uae-map.json';
import { EMIRATES, DELIVERY_TIMES, HOURS, MAPS } from '../lib/data';
import { useQuote } from './Quote';
import { I } from './Icons';

/* Real coastline and borders (Natural Earth, 1:10m) with true city positions.
   Selecting a northern emirate zooms in so the close-together cities can be told apart. */
type VB = [number, number, number, number];
const VIEWS: Record<'all' | 'north', VB> = { all: [425, 40, 575, 450], north: [672, 78, 300, 200] };
const YARD = geo.pts['Al Sajaa (our yard)'] as number[];
const CITY: Record<string, { p: number[]; dx: number; dy: number; a: 'start' | 'end' | 'middle'; minor?: boolean }> = {
  Sharjah: { p: geo.pts.Sharjah, dx: -11, dy: 3, a: 'end' },
  Dubai: { p: geo.pts.Dubai, dx: -11, dy: 12, a: 'end' },
  'Abu Dhabi': { p: geo.pts['Abu Dhabi'], dx: 11, dy: 5, a: 'start' },
  Ajman: { p: geo.pts.Ajman, dx: -11, dy: -5, a: 'end', minor: true },
  'Umm Al Quwain': { p: geo.pts['Umm Al Quwain'], dx: -11, dy: -3, a: 'end', minor: true },
  'Ras Al Khaimah': { p: geo.pts['Ras Al Khaimah'], dx: -11, dy: -6, a: 'end' },
  Fujairah: { p: geo.pts.Fujairah, dx: -6, dy: 20, a: 'middle' },
  'Al Ain': { p: geo.pts['Al Ain'], dx: 11, dy: 5, a: 'start' }
};
const NORTH = ['Sharjah', 'Dubai', 'Ajman', 'Umm Al Quwain'];

export function UaeMap() {
  const { open } = useQuote();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 700, h: 520 });
  const [view, setView] = useState<'all' | 'north'>('all');
  const [vb, setVb] = useState<VB>(VIEWS.all);
  const [sel, setSel] = useState(-1);
  const anim = useRef(0);
  useEffect(() => { const el = box.current!; const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect(); }, []);
  useEffect(() => {
    const from = vb, to = VIEWS[view], t0 = performance.now(), D = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 700;
    cancelAnimationFrame(anim.current);
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
      setVb(from.map((v, i) => v + (to[i] - v) * e) as VB);
      if (k < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(anim.current);
  }, [view]);
  const pick = (i: number) => { setSel(i); setView(NORTH.includes(EMIRATES[i]) ? 'north' : 'all'); };
  const k = Math.max(vb[2] / size.w, vb[3] / size.h);   // svg units per css pixel
  const fs = 13 * k;
  const selName = sel >= 0 ? EMIRATES[sel] : '';
  const route = (p: number[]) => { const mx = (p[0] + YARD[0]) / 2, my = (p[1] + YARD[1]) / 2 - Math.hypot(p[0] - YARD[0], p[1] - YARD[1]) * 0.22; return `M${YARD[0]},${YARD[1]}Q${mx},${my} ${p[0]},${p[1]}`; };
  return (
    <div className="deliver">
      <div className="dl-panel" data-r>
        <p className="eyebrow">Delivery</p>
        <h2 className="h2" id="del-t">Where we deliver</h2>
        <p className="lead" style={{ marginTop: 14 }}>Every order goes out on our own trucks from Al Sajaa, Sharjah. Pick an emirate to see the usual delivery time.</p>
        <div className="ems">{EMIRATES.map((e, i) => <button key={e} type="button" aria-pressed={sel === i} onClick={() => pick(i)}>{e}</button>)}</div>
        <div className="dl-info">
          <div className="row"><I n="pin" /><div><b>Al Sajaa Industrial Area</b><span>Sharjah, United Arab Emirates</span></div></div>
          <div className="row"><I n="clock" /><div><b>{HOURS}</b><span>Closed on Sunday</span></div></div>
          <div className="btns">
            <button className="btn btn-ink btn-sm" type="button" onClick={() => open({ delivery: sel >= 0 ? EMIRATES[sel] : undefined })}>Get a delivery quote</button>
            <a className="btn btn-line btn-sm" href={MAPS} target="_blank" rel="noopener">Directions<I n="up-right" s className="arr" /></a>
          </div>
        </div>
      </div>
      <div className="map" ref={box} data-r>
        <svg viewBox={vb.join(' ')} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Map of the UAE showing our yard in Al Sajaa, Sharjah, and the seven emirates">
          <rect x={-200} y={-200} width={1400} height={1200} fill="#e6edf1" />
          {Object.entries(geo.land).filter(([n]) => n !== 'United Arab Emirates').map(([n, d]) => <path key={n} className="land" d={d as string} strokeWidth={k} />)}
          <path className="land uae" d={geo.land['United Arab Emirates'] as string} strokeWidth={1.3 * k} />
          <text className="sea-t" x={view === 'all' ? 520 : 700} y={view === 'all' ? 150 : 120} fontSize={11 * k} letterSpacing={2 * k}>ARABIAN GULF</text>
          {view === 'all' && <text className="sea-t" x={905} y={392} fontSize={11 * k} letterSpacing={2 * k} textAnchor="middle">OMAN</text>}
          {selName && CITY[selName] && <path className="route on" d={route(CITY[selName].p)} pathLength={1} strokeWidth={2.6 * k} key={selName} />}
          {Object.entries(CITY).map(([n, c]) => {
            const on = n === selName, show = !c.minor || view === 'north' || on;
            return (
              <g key={n} className={`cty ${on ? 'on' : ''}`}>
                <circle cx={c.p[0]} cy={c.p[1]} r={(on ? 6 : 4.5) * k} strokeWidth={1.6 * k} />
                {show && <text className="cty-t" x={c.p[0] + c.dx * k} y={c.p[1] + c.dy * k} textAnchor={c.a} fontSize={fs} strokeWidth={4 * k}>{n}</text>}
              </g>
            );
          })}
          <g className="yard">
            <circle className="o" cx={YARD[0]} cy={YARD[1]} r={14 * k} />
            <circle className="i2" cx={YARD[0]} cy={YARD[1]} r={6.5 * k} strokeWidth={2.5 * k} />
            <text className="yard-t" x={YARD[0] + 13 * k} y={YARD[1] + 4.5 * k} fontSize={fs} strokeWidth={4 * k}>Our yard</text>
          </g>
        </svg>
        <div className="map-zoom" role="group" aria-label="Map view">
          <button type="button" aria-pressed={view === 'all'} onClick={() => setView('all')}>All UAE</button>
          <button type="button" aria-pressed={view === 'north'} onClick={() => setView('north')}>Northern emirates</button>
        </div>
        <div className="map-card" aria-live="polite">
          {sel < 0 ? <><b>Al Sajaa, Sharjah</b><span>Our yard. Collection is also available.</span></> : <><b>{sel === 0 ? 'Within Sharjah' : `Al Sajaa to ${EMIRATES[sel]}`}</b><span>Usual delivery time: {DELIVERY_TIMES[sel].toLowerCase()}.</span></>}
        </div>
      </div>
    </div>
  );
}
