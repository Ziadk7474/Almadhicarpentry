/* merges the Arabic dictionary files into src/lib/ar-dict.ts (rules live in src/lib/ar.ts) */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const dict = {};
for (const f of readdirSync('scripts').filter(f => /^ar-dict-.*\.json$/.test(f)).sort()) {
  const d = JSON.parse(readFileSync('scripts/' + f, 'utf8'));
  for (const [k, v] of Object.entries(d)) { if (dict[k] !== undefined && dict[k] !== v) console.warn('ar: two translations for', JSON.stringify(k)); dict[k] = v; }
}
writeFileSync('src/lib/ar-dict.ts', '/* generated from scripts/ar-dict-*.json by scripts/ar-build.mjs, do not edit here */\nexport const AR: Record<string, string> = ' + JSON.stringify(dict, null, 0).replace(/","/g, '",\n"') + ';\n');
console.log('ar dictionary:', Object.keys(dict).length, 'strings');
