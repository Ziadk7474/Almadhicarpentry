/* Arabic pages: the dictionary (generated) plus rules for text that is built from numbers or names. */
import { t, ltr } from './i18n';
export { AR } from './ar-dict';
const unit = (s: string) => s.replace(/ cm\b/g, ' سم').replace(/ mm\b/g, ' مم');
export const AR_RULES: [RegExp, (m: RegExpMatchArray) => string | undefined][] = [
  [/^(\d+(?:\.\d+)?) × (\d+(?:\.\d+)?) cm \(standard\)$/, m => `${m[1]} × ${m[2]} سم (قياسي)`],
  [/^[\d.,]+( × [\d.,]+)*( (cm|mm))?$/, m => unit(m[0])],
  [/^More about (.+)$/, m => `المزيد عن ${t(m[1])}`],
  [/^Less (.+)$/, m => `تقليل ${t(m[1])}`],
  [/^More (.+)$/, m => `زيادة ${t(m[1])}`],
  [/^(.+) cookies$/, m => (m[1] === 'أساسية' ? 'الملفات الأساسية' : `ملفات ${m[1]}`)],
  [/^Step (\d+)$/, m => `الخطوة ${m[1]}`],
  [/^Call ([\d\s+]+)$/, m => `اتصل على ${ltr(m[1].trim())}`],
  [/^3D view of your pallet: (\d+) by (\d+) by (\d+) millimetres\. Drag to turn it\.$/, m => `عرض ثلاثي الأبعاد لطبليتك: ${m[1]} × ${m[2]} × ${m[3]} مم. اسحب لتدويرها.`],
  [/^[\w.+-]+@[\w-]+\.[\w.]+$/, m => m[0]],
];
