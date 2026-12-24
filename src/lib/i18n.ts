/* English is written straight in the components. On the Arabic pages every visible string goes through t(),
   which looks it up in the Arabic dictionary (src/lib/ar.ts). The JSX runtime in src/jsx calls this for
   text children and for the text props listed below, so components stay plain English. */
export type Lang = 'en' | 'ar';
let LANG: Lang = 'en';
let DICT: Record<string, string> = {};
let RULES: [RegExp, (m: RegExpMatchArray) => string | undefined][] = [];
export const MISS = new Set<string>();
export function setLang(l: Lang, dict?: Record<string, string>, rules?: typeof RULES) { LANG = l; if (dict) DICT = dict; if (rules) RULES = rules; }
export const lang = () => LANG;
export const isAr = () => LANG === 'ar';
const LATIN = /[A-Za-z]/;
const PHONE = /^\+?[\d][\d\s()-]{6,}$/;
/* left-to-right isolate, so phone numbers keep their digit order inside Arabic text */
export const ltr = (s: string) => `\u2066${s}\u2069`;
export function t(s: string): string {
  if (LANG !== 'ar' || !s) return s;
  const core = s.trim();
  if (!core) return s;
  const lead = s.slice(0, s.length - s.trimStart().length), trail = s.slice(s.trimEnd().length);
  if (PHONE.test(core)) return lead + ltr(core) + trail;
  if (!LATIN.test(core) || /[\u0600-\u06FF]/.test(core)) return s;
  const hit = DICT[core];
  if (hit !== undefined) return lead + hit + trail;
  for (const [re, fn] of RULES) { const m = core.match(re); if (m) { const r = fn(m); if (r !== undefined) return lead + r + trail; } }
  MISS.add(core);
  return s;
}
/* text props on HTML elements */
const HOST_TEXT = new Set(['title', 'aria-label', 'placeholder', 'alt', 'aria-roledescription', 'aria-valuetext', 'label']);
/* props of our own components that carry words */
const COMP_TEXT = new Set(['title', 'lead', 'eyebrow', 'crumb', 'label', 'text', 'name', 'sub', 'kick', 'head', 'caption', 'hint', 'note', 'heading', 'desc', 'alt', 'tag', 'cta', 'placeholder', 'unit', 'help', 'error', 'err']);
const ASSET = /^(assets\/|favicon|icon-|logo-|site\.webmanifest)/;
function tChildren(c: unknown): unknown {
  if (typeof c === 'string') return t(c);
  if (Array.isArray(c)) { let changed = false; const out = c.map(x => { const y = tChildren(x); if (y !== x) changed = true; return y; }); return changed ? out : c; }
  return c;
}
export function trProps(type: unknown, props: Record<string, unknown> | null) {
  if (LANG !== 'ar' || !props) return props;
  let out: Record<string, unknown> | null = null;
  const set = (k: string, v: unknown) => { if (!out) out = { ...props }; out[k] = v; };
  const host = typeof type === 'string';
  for (const k in props) {
    const v = props[k];
    if (k === 'children') { const c = tChildren(v); if (c !== v) set(k, c); continue; }
    if (typeof v !== 'string') continue;
    if (host) {
      if (HOST_TEXT.has(k)) { const r = t(v); if (r !== v) set(k, r); }
      else if ((k === 'src' || k === 'href' || k === 'poster') && ASSET.test(v)) set(k, '../' + v);
    } else if (COMP_TEXT.has(k)) { const r = t(v); if (r !== v) set(k, r); }
  }
  return out || props;
}
/* Arabic number + noun: [one, two, 3 to 10, 11 and up], e.g. ['لوح', 'لوحان', 'ألواح', 'لوحًا'] */
export function arN(n: number | string, f: [string, string, string, string]) {
  const v = typeof n === 'number' ? n : Number(String(n).trim());
  if (!Number.isFinite(v) || String(n).trim() === '') return `${n} ${f[3]}`;
  if (v === 1) return `${f[0]} واحد`.replace('طبلية واحد', 'طبلية واحدة');
  if (v === 2) return f[1];
  const m = v % 100;
  return `${n} ${m >= 3 && m <= 10 ? f[2] : f[3]}`;
}
export const BOARDS: [string, string, string, string] = ['لوح', 'لوحان', 'ألواح', 'لوحًا'];
export const PALLETS: [string, string, string, string] = ['طبلية', 'طبليتان', 'طبليات', 'طبلية'];
