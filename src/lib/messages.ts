import { isAr, t, arN, PALLETS } from './i18n';
const AR_UNITS: Record<string, [string, string, string, string]> = { pallets: PALLETS, pieces: ['قطعة', 'قطعتان', 'قطع', 'قطعة'], sacks: ['كيس', 'كيسان', 'أكياس', 'كيسًا'] };
const qtyText = (q: string, unit: string) => (isAr() && AR_UNITS[unit] ? arN(q, AR_UNITS[unit]) : `${q} ${unit}`);
import { CO, EMAIL, PRODUCTS, SKIP, WA_NO, type ProductKey } from './data';

type Toast = (t: string) => void;
let toastFn: Toast = () => {};
export function setToast(fn: Toast) { toastFn = fn; }
export const toast = (t: string) => toastFn(t);

function openLink(url: string) {
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
}
export function openWa(text: string) {
  openLink(`https://wa.me/${WA_NO}?text=${encodeURIComponent(text)}`);
  toastFn(t('Opening WhatsApp'));
}
export function openMail(subject: string, body: string) {
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
  toastFn(t('Opening your email app'));
}
const COA = 'منجرة الماضي';
export const waGeneral = () => openWa(isAr() ? `مرحبًا ${COA}،` : `Hello ${CO},`);
export function waProduct(key: ProductKey, size?: string) {
  if (isAr()) { openWa(`مرحبًا ${COA}،\n\nأرغب في عرض سعر لـ *${t(PRODUCTS[key].name)}${size ? '، ' + t(size) : ''}*.\n\nشكرًا لكم.`); return; }
  openWa(`Hello ${CO},\n\nI would like a quote for *${PRODUCTS[key].name}${size ? ', ' + size : ''}*.\n\nThank you.`);
}

export interface BuyFields { product: ProductKey; option: string; sizeSel: string; sizeTxt: string; qty: string; delivery: string; heat: string; }
export interface SellFields { item: string; qty: string; location: string; }
export interface Details { notes: string; name: string; phone: string; company: string; }

export function sizeText(f: BuyFields) {
  const p = PRODUCTS[f.product];
  if (p.size === 'none') return '';
  if (p.size === 'pallet' && f.sizeSel !== 'Other size') return t(f.sizeSel);
  return f.sizeTxt.trim() || t('To be confirmed');
}

export function buildMessage(mode: 'buy' | 'sell', b: BuyFields, s: SellFields, d: Details) {
  const rows: [string, string][] = [];
  let wa: string, mail: string, subj: string, outro = '', outroMail = '';
  const notes = d.notes.trim();
  if (mode === 'buy') {
    const p = PRODUCTS[b.product], q = b.qty.trim(), sz = sizeText(b);
    rows.push([t('Product'), t(p.name)]);
    if (p.opt && !SKIP.includes(b.option)) rows.push([t(p.opt.label), t(b.option)]);
    if (sz) rows.push([t('Size'), sz]);
    rows.push([t('Quantity'), q ? qtyText(q, p.unit) : t('To be confirmed')]);
    rows.push([t('Delivery'), t(b.delivery)]);
    if (p.ht && b.heat !== 'Not needed') rows.push([t('Heat treatment'), b.heat === 'Not sure' ? t('Not sure, please advise') : t('ISPM-15 required')]);
    if (notes) rows.push([t('Notes'), notes]);
    if (isAr()) {
      wa = `مرحبًا ${COA}،\n\nأرغب في عرض سعر لما يلي:\n\n`;
      mail = `السادة فريق ${COA} المحترمين،\n\nأرجو إرسال عرض سعر لما يلي:\n\n`;
      subj = `طلب عرض سعر: ${t(p.name)}${q ? `، ${qtyText(q, p.unit)}` : ''}`;
    } else {
    wa = `Hello ${CO},\n\nI would like a quote for:\n\n`;
    mail = `Dear ${CO} team,\n\nPlease send me a quote for the following:\n\n`;
    subj = `Quote request: ${p.name}${q ? `, ${q} ${p.unit}` : ''}`;
    }
  } else {
    const sq = s.qty.trim();
    rows.push([t('Item'), t(s.item)]);
    if (sq) rows.push([t('Quantity'), sq]);
    rows.push([t('Location'), t(s.location)]);
    if (notes) rows.push([t('Notes'), notes]);
    if (isAr()) {
      wa = `مرحبًا ${COA}،\n\nعندي ما يلي للبيع:\n\n`;
      mail = `السادة فريق ${COA} المحترمين،\n\nعندي ما يلي للبيع:\n\n`;
      subj = `عرض بيع: ${t(s.item)}، ${t(s.location)}`;
      outro = '\n\nسأرسل الصور في هذه المحادثة.'; outroMail = '\n\nالصور مرفقة.';
    } else {
    wa = `Hello ${CO},\n\nI have the following to sell:\n\n`;
    mail = `Dear ${CO} team,\n\nI have the following to sell:\n\n`;
    subj = `Offer to sell: ${s.item}, ${s.location}`;
    outro = '\n\nI will send photos in this chat.'; outroMail = '\n\nPhotos are attached.';
    }
  }
  wa += rows.map(r => `*${r[0]}:* ${r[1]}`).join('\n') + outro;
  mail += rows.map(r => `${r[0]}: ${r[1]}`).join('\n') + outroMail;
  const sig = [d.name.trim(), d.company.trim()].filter(Boolean), sigMail = [d.name.trim(), d.company.trim(), d.phone.trim()].filter(Boolean);
  if (isAr()) {
    wa += '\n\nشكرًا لكم' + (sig.length ? '،\n' + sig.join('\n') : '.');
    mail += '\n\nمع خالص التحية' + (sigMail.length ? '،\n' + sigMail.join('\n') : '');
  } else {
  wa += '\n\nThank you' + (sig.length ? ',\n' + sig.join('\n') : '.');
  mail += '\n\nKind regards' + (sigMail.length ? ',\n' + sigMail.join('\n') : '');
  }
  return { wa, mail, subj };
}
