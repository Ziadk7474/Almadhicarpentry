import { isAr, t, arN, BOARDS, PALLETS } from './i18n';
/* Pallet description used by the 3D view, the builder form and the quote message.
   All sizes are in millimetres.
   Axes: x runs along the pallet length (L), z along the width (W), y is up.
   Top boards run along z (they are W long) and sit side by side along x.
   Block pallet: cross boards run along x on top of the blocks, one per block row.
   Stringer pallet: solid stringers run along x, no blocks. */

export type Kind = 'block' | 'stringer';
export type Bottom = 'runners' | 'perimeter' | 'deck' | 'none';

export interface Spec {
  kind: Kind;
  L: number; W: number; H: number;
  topN: number; topW: number; edgeW: number; topT: number;
  crossN: number; crossW: number; crossT: number;
  blockN: number; blockW: number;
  strN: number; strW: number; overhang: number;
  bottom: Bottom; botN: number; botW: number; botT: number;
}

export type Layer = 'top' | 'cross' | 'block' | 'stringer' | 'bottom';
export interface Part { layer: Layer; x: number; y: number; z: number; sx: number; sy: number; sz: number }
export interface Nail { x: number; y: number; z: number }

export const STANDARD: Spec = {
  kind: 'block', L: 1200, W: 1000, H: 150,
  topN: 5, topW: 120, edgeW: 145, topT: 22,
  crossN: 3, crossW: 145, crossT: 22,
  blockN: 3, blockW: 145,
  strN: 3, strW: 70, overhang: 0,
  bottom: 'runners', botN: 5, botW: 120, botT: 22
};

export const PRESETS: { id: string; name: string; note: string; spec: Spec }[] = [
  { id: 'standard', name: 'Standard block', note: '1200 × 1000, four-way', spec: STANDARD },
  { id: 'euro', name: 'Euro pallet', note: '1200 × 800, four-way', spec: { ...STANDARD, W: 800, H: 144, topW: 100 } },
  { id: 'closed', name: 'Close boarded', note: 'No gaps on top', spec: { ...STANDARD, topN: 10, topW: 120, edgeW: 120 } },
  { id: 'perimeter', name: 'Perimeter base', note: 'Four-way, framed bottom', spec: { ...STANDARD, topN: 7, topW: 110, bottom: 'perimeter' } },
  { id: 'twoway', name: 'Two-way stringer', note: 'Solid stringers, no blocks', spec: { ...STANDARD, kind: 'stringer', H: 120, topN: 7, topW: 100, edgeW: 100, topT: 20, strN: 3, strW: 70, bottom: 'none' } },
  { id: 'reversible', name: 'Two-way reversible', note: 'Same deck top and bottom', spec: { ...STANDARD, kind: 'stringer', H: 140, topN: 7, topW: 100, edgeW: 100, topT: 20, strN: 3, strW: 70, bottom: 'deck', botN: 7, botW: 100, botT: 20 } },
  { id: 'wing', name: 'Wing type', note: 'Top boards overhang', spec: { ...STANDARD, kind: 'stringer', H: 120, topN: 7, topW: 100, edgeW: 100, topT: 20, strN: 3, strW: 70, overhang: 90, bottom: 'none' } }
];

export const supportH = (s: Spec) =>
  s.kind === 'block'
    ? s.H - s.topT - s.crossT - (s.bottom === 'none' ? 0 : s.botT)
    : s.H - s.topT - (s.bottom === 'deck' ? s.botT : 0);

export const bottomOf = (s: Spec): Bottom => (s.kind === 'block' ? (s.bottom === 'deck' ? 'runners' : s.bottom) : (s.bottom === 'deck' ? 'deck' : 'none'));

/* evenly spread n items of the given widths edge to edge over a span; returns centres */
function spread(span: number, widths: number[]) {
  const n = widths.length; if (!n) return [];
  if (n === 1) return [0];
  const total = widths.reduce((a, b) => a + b, 0), gap = (span - total) / (n - 1);
  const out: number[] = []; let x = -span / 2;
  widths.forEach(w => { out.push(x + w / 2); x += w + gap; });
  return out;
}
const topWidths = (s: Spec) => Array.from({ length: s.topN }, (_, i) => (s.topN > 2 && (i === 0 || i === s.topN - 1) ? s.edgeW : s.topN <= 2 ? s.edgeW : s.topW));
const rowsZ = (s: Spec) => (s.kind === 'block'
  ? spread(s.W, Array(s.crossN).fill(s.crossW))
  : spread(s.W - 2 * s.overhang, Array(s.strN).fill(s.strW)));

export function build(sIn: Spec) {
  const s = { ...sIn, bottom: bottomOf(sIn) };
  const parts: Part[] = [], nails: Nail[] = [];
  const sh = supportH(s), botT = s.bottom === 'none' ? 0 : s.botT;
  const tw = topWidths(s), tx = spread(s.L, tw);
  tx.forEach((x, i) => parts.push({ layer: 'top', x, y: s.H - s.topT / 2, z: 0, sx: tw[i], sy: s.topT, sz: s.W }));
  const rz = rowsZ(s);
  if (s.kind === 'block') {
    const yc = botT + sh + s.crossT / 2;
    rz.forEach(z => parts.push({ layer: 'cross', x: 0, y: yc, z, sx: s.L, sy: s.crossT, sz: s.crossW }));
    const bx = spread(s.L, Array(s.blockN).fill(s.blockW));
    rz.forEach(z => bx.forEach(x => parts.push({ layer: 'block', x, y: botT + sh / 2, z, sx: s.blockW, sy: sh, sz: s.crossW })));
    if (s.bottom === 'runners') rz.forEach(z => parts.push({ layer: 'bottom', x: 0, y: botT / 2, z, sx: s.L, sy: botT, sz: s.crossW }));
    if (s.bottom === 'perimeter') {
      [-1, 1].forEach(k => parts.push({ layer: 'bottom', x: k * (s.L / 2 - s.blockW / 2), y: botT / 2, z: 0, sx: s.blockW, sy: botT, sz: s.W }));
      rz.forEach(z => parts.push({ layer: 'bottom', x: 0, y: botT / 2, z, sx: s.L - 2 * s.blockW, sy: botT, sz: s.crossW }));
    }
  } else {
    rz.forEach(z => parts.push({ layer: 'stringer', x: 0, y: botT + sh / 2, z, sx: s.L, sy: sh, sz: s.strW }));
    if (s.bottom === 'deck') spread(s.L, Array(s.botN).fill(s.botW)).forEach(x => parts.push({ layer: 'bottom', x, y: botT / 2, z: 0, sx: s.botW, sy: botT, sz: s.W }));
  }
  /* two nails at every joint where a top board crosses a support, staggered like a real nailing pattern */
  const sw = s.kind === 'block' ? s.crossW : s.strW;
  tx.forEach((x, i) => rz.forEach(z => {
    const dx = tw[i] * 0.24, dz = Math.min(sw * 0.2, 22);
    nails.push({ x: x - dx, y: s.H, z: z - dz }, { x: x + dx, y: s.H, z: z + dz });
  }));
  return { parts, nails, spec: s };
}

export interface Check { errors: string[]; warns: string[] }
export function check(s: Spec): Check {
  const e: string[] = [], w: string[] = [], A = isAr();
  const tw = topWidths(s).reduce((a, b) => a + b, 0);
  if (tw > s.L) e.push(A ? `الألواح العلوية لا تتسع: ${arN(s.topN, BOARDS)} تحتاج إلى ${tw} مم، لكن طول الطبلية ${s.L} مم. استخدم ألواحًا أقل أو أضيق.` : `The top boards do not fit: ${s.topN} boards need ${tw} mm, but the pallet is ${s.L} mm long. Use fewer or narrower boards.`);
  const sh = supportH(s);
  if (s.kind === 'block') {
    if (s.crossN * s.crossW > s.W) e.push(A ? `الألواح العرضية لا تتسع: ${s.crossN} × ${s.crossW} مم أكثر من العرض البالغ ${s.W} مم.` : `The cross boards do not fit: ${s.crossN} × ${s.crossW} mm is more than the ${s.W} mm width.`);
    if (s.blockN * s.blockW > s.L) e.push(A ? `المكعبات لا تتسع: ${s.blockN} × ${s.blockW} مم أكثر من الطول البالغ ${s.L} مم.` : `The blocks do not fit: ${s.blockN} × ${s.blockW} mm is more than the ${s.L} mm length.`);
    if (sh < 30) e.push(A ? `ارتفاع المكعبات سيكون ${sh} مم فقط. زِد الارتفاع الكلي أو استخدم ألواحًا أرق.` : `The blocks would be only ${sh} mm high. Raise the total height or use thinner boards.`);
    else if (sh < 70) w.push(A ? `ارتفاع المكعبات ${sh} مم. إذا قلّ عن 70 مم تقريبًا، قد لا تدخل شوكات الرافعة وعربات الطبليات.` : `Blocks are ${sh} mm high. Under about 70 mm, forks and pallet jacks may not fit.`);
  } else {
    if (s.strN * s.strW + 2 * s.overhang > s.W) e.push(A ? `العوارض لا تتسع في العرض البالغ ${s.W} مم. استخدم عوارض أقل أو بروزًا أقل.` : `The stringers do not fit across the ${s.W} mm width. Use fewer stringers or less overhang.`);
    if (sh < 30) e.push(A ? `ارتفاع العوارض سيكون ${sh} مم فقط. زِد الارتفاع الكلي أو استخدم ألواحًا أرق.` : `The stringers would be only ${sh} mm high. Raise the total height or use thinner boards.`);
    else if (sh < 70) w.push(A ? `ارتفاع العوارض ${sh} مم. إذا قلّ عن 70 مم تقريبًا، قد لا تدخل شوكات الرافعة.` : `Stringers are ${sh} mm high. Under about 70 mm, forks may not fit.`);
    if (bottomOf(s) === 'deck' && s.botN * s.botW > s.L) e.push(A ? `ألواح القاعدة لا تتسع: ${s.botN} × ${s.botW} مم أكثر من الطول البالغ ${s.L} مم.` : `The bottom boards do not fit: ${s.botN} × ${s.botW} mm is more than the ${s.L} mm length.`);
  }
  return { errors: e, warns: w };
}

export function summary(s: Spec) {
  const { parts, nails } = build(s);
  const n = (l: Layer) => parts.filter(p => p.layer === l).length;
  const vol = parts.reduce((a, p) => a + p.sx * p.sy * p.sz, 0) / 1e9;
  return { top: n('top'), cross: n('cross'), block: n('block'), stringer: n('stringer'), bottom: n('bottom'), nails: nails.length, vol, kg: vol * 500 };
}

export const kindLabel = (s: Spec) => {
  const A = isAr();
  if (s.kind === 'block') return s.bottom === 'perimeter' ? (A ? 'طبلية بمكعبات، دخول من أربع جهات، بقاعدة إطارية' : 'Block pallet, four-way entry, perimeter base') : (A ? 'طبلية بمكعبات، دخول من أربع جهات' : 'Block pallet, four-way entry');
  const b = bottomOf(s);
  const extra = [s.overhang > 0 ? (A ? 'بألواح بارزة' : 'wing type') : '', b === 'deck' ? (s.botN === s.topN && s.botW === s.topW ? (A ? 'بوجهين' : 'reversible') : (A ? 'مع سطح سفلي' : 'with bottom deck')) : ''].filter(Boolean).join(A ? '، ' : ', ');
  return A ? `طبلية بعوارض، دخول من جهتين${extra ? '، ' + extra : ''}` : `Stringer pallet, two-way entry${extra ? ', ' + extra : ''}`;
};

/* the parts list, one line each, for the quote message and the picture */
export function specLines(s: Spec): [string, string][] {
  const b = bottomOf(s), sh = supportH(s);
  if (isAr()) {
    const tw = s.topN > 2 && s.edgeW !== s.topW ? `الخارجية بعرض ${s.edgeW} مم والداخلية بعرض ${s.topW} مم` : `بعرض ${s.topN > 2 ? s.topW : s.edgeW} مم`;
    const r: [string, string][] = [
      ['نوع الطبلية', kindLabel(s)],
      ['المقاس', `${s.L} × ${s.W} × ${s.H} مم (الطول × العرض × الارتفاع)`],
      ['السطح العلوي', `${arN(s.topN, BOARDS)}، بسماكة ${s.topT} مم، ${tw}`]
    ];
    if (s.kind === 'block') {
      r.push(['الألواح العرضية', `${s.crossN}، مقاس ${s.crossW} × ${s.crossT} مم`]);
      r.push(['المكعبات', `${s.crossN * s.blockN} (${s.blockN} في كل صف)، مقاس ${s.blockW} × ${s.crossW} × ${sh} مم`]);
      r.push(['القاعدة', b === 'runners' ? `${arN(s.crossN, BOARDS)}، مقاس ${s.crossW} × ${s.botT} مم` : b === 'perimeter' ? `قاعدة إطارية بألواح سماكتها ${s.botT} مم` : 'بدون ألواح قاعدة']);
    } else {
      r.push(['العوارض', `${s.strN}، بسماكة ${s.strW} مم وارتفاع ${sh} مم`]);
      if (s.overhang > 0) r.push(['بروز الألواح', `${s.overhang} مم من كل جهة`]);
      r.push(['القاعدة', b === 'deck' ? `${arN(s.botN, BOARDS)}، مقاس ${s.botW} × ${s.botT} مم` : 'بدون ألواح قاعدة']);
    }
    return r;
  }
  const topW = s.topN > 2 && s.edgeW !== s.topW ? `outer ${s.edgeW} mm, inner ${s.topW} mm wide` : `${s.topN > 2 ? s.topW : s.edgeW} mm wide`;
  const rows: [string, string][] = [
    ['Pallet type', kindLabel(s)],
    ['Size', `${s.L} × ${s.W} × ${s.H} mm (L × W × H)`],
    ['Top deck', `${s.topN} boards, ${s.topT} mm thick, ${topW}`]
  ];
  if (s.kind === 'block') {
    rows.push(['Cross boards', `${s.crossN}, ${s.crossW} × ${s.crossT} mm`]);
    rows.push(['Blocks', `${s.crossN * s.blockN} (${s.blockN} per row), ${s.blockW} × ${s.crossW} × ${sh} mm`]);
    rows.push(['Bottom', b === 'runners' ? `${s.crossN} boards, ${s.crossW} × ${s.botT} mm` : b === 'perimeter' ? `Perimeter base, ${s.botT} mm boards` : 'No bottom boards']);
  } else {
    rows.push(['Stringers', `${s.strN}, ${s.strW} mm thick, ${sh} mm high`]);
    if (s.overhang > 0) rows.push(['Wing overhang', `${s.overhang} mm each side`]);
    rows.push(['Bottom', b === 'deck' ? `${s.botN} boards, ${s.botW} × ${s.botT} mm` : 'No bottom boards']);
  }
  return rows;
}

export interface Order { qty: string; delivery: string; heat: string; notes: string; name: string; phone: string; company: string }

export function customMessage(s: Spec, o: Order, withPicture: boolean) {
  if (isAr()) {
    const CO = 'منجرة الماضي';
    const ex: [string, string][] = [['الكمية', arN(o.qty, PALLETS)], ['التوصيل', t(o.delivery)]];
    if (o.heat === 'Required for export') ex.push(['المعالجة الحرارية', 'مطلوبة (ISPM-15)']);
    if (o.heat === 'Not sure') ex.push(['المعالجة الحرارية', 'غير متأكد، أرجو النصيحة']);
    if (o.notes.trim()) ex.push(['ملاحظات', o.notes.trim()]);
    const all = [...specLines(s), ...ex];
    const sign = [o.name, o.company].filter(x => x.trim()).join('\n');
    const pic = withPicture ? '\n\nمرفق صورة ثلاثية الأبعاد للطبلية.' : '';
    const wa = `مرحبًا ${CO}،\n\nأرغب في عرض سعر لطبلية بمقاس خاص:\n\n${all.map(([k, v]) => `*${k}:* ${v}`).join('\n')}${pic}\n\nشكرًا لكم${sign ? '،\n' + sign : '.'}`;
    const mailSign = [o.name, o.company, o.phone].filter(x => x.trim()).join('\n');
    const mail = `السادة فريق ${CO} المحترمين،\n\nأرجو إرسال عرض سعر للطبلية الخاصة التالية:\n\n${all.map(([k, v]) => `${k}: ${v}`).join('\n')}${pic}\n\nمع خالص التحية${mailSign ? '،\n' + mailSign : ''}`;
    const subj = `طلب عرض سعر: طبلية بمقاس خاص ${s.L} × ${s.W} × ${s.H} مم، ${arN(o.qty, PALLETS)}`;
    return { wa, mail, subj };
  }
  const CO = 'Al Madhi Carpentry';
  const lines = specLines(s);
  const extra: [string, string][] = [['Quantity', `${o.qty} pallets`], ['Delivery', o.delivery]];
  if (o.heat === 'Required for export') extra.push(['Heat treatment', 'ISPM-15 required']);
  if (o.heat === 'Not sure') extra.push(['Heat treatment', 'Not sure, please advise']);
  if (o.notes.trim()) extra.push(['Notes', o.notes.trim()]);
  const all = [...lines, ...extra];
  const sign = [o.name, o.company].filter(x => x.trim()).join('\n');
  const pic = withPicture ? '\n\nA 3D picture of the pallet is attached.' : '';
  const wa = `Hello ${CO},\n\nI would like a quote for a custom pallet:\n\n${all.map(([k, v]) => `*${k}:* ${v}`).join('\n')}${pic}\n\nThank you${sign ? ',\n' + sign : '.'}`;
  const mailSign = [o.name, o.company, o.phone].filter(x => x.trim()).join('\n');
  const mail = `Dear ${CO} team,\n\nPlease send me a quote for the following custom pallet:\n\n${all.map(([k, v]) => `${k}: ${v}`).join('\n')}${pic}\n\nKind regards${mailSign ? ',\n' + mailSign : ''}`;
  const subj = `Quote request: custom pallet ${s.L} × ${s.W} × ${s.H} mm, ${o.qty} pallets`;
  return { wa, mail, subj };
}
