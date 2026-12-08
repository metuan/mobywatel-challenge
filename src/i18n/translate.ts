import type { ReactNode } from 'react';
import type { Lang } from '@/i18n/lang';
import { KEEP, STRINGS } from '@/i18n/strings';

/*
 * Gettext-style lookup: the Polish text is the key, so screens keep their Polish copy as it is
 * and a missing translation falls back to Polish instead of showing a key.
 *
 * A key may hold numbers ("Krok {0} z {1}") or named slots ("{kto} potwierdził"). Numbers are found
 * on their own, so "Krok 2 z 5" finds "Krok {0} z {1}". Text in a named slot is translated too.
 * Text split by inline elements is looked up whole, with the elements as <0>, <1>…:
 * "Masz <0> do zapłaty" lets a translation move the bold part where its grammar needs it.
 */

const COL = { uk: 0, en: 1 } as const;
const NUM = /(?<![<\d])\d+(?:[.,:]\d+|[\u00a0 ]\d{3}(?!\d))*/g;
const SLOT = /\{([a-z]+)\}/g;

const exact = new Map<string, readonly [string, string]>();
const patterns: { re: RegExp; slots: string[]; t: readonly [string, string] }[] = [];
const known = new Set<string>(KEEP);

for (const [pl, t] of Object.entries(STRINGS)) {
  const k = norm(pl);
  exact.set(k, t);
  known.add(norm(t[0])).add(norm(t[1]));
  const slots = [...k.matchAll(SLOT)].map(m => m[1]);
  if (slots.length) {
    const src = k
      .split(SLOT)
      .map((part, i) => (i % 2 ? '(.+?)' : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
      .join('');
    patterns.push({ re: new RegExp('^' + src + '$'), slots, t });
  }
}

function norm(s: string) {
  return s.replace(/\s+/g, ' ').trim();
}

/** Polish text shown in another language because nothing translates it. Read by tests/i18n. */
export const missing = new Set<string>();
if (typeof window !== 'undefined')
  (window as unknown as { __i18nMissing: Set<string> }).__i18nMissing = missing;

const cache = { uk: new Map<string, string>(), en: new Map<string, string>() };

function lookup(k: string, lang: 'uk' | 'en'): string | undefined {
  const col = COL[lang];
  const hit = exact.get(k);
  if (hit) return hit[col];
  const nums: string[] = [];
  const gen = k.replace(NUM, m => `{${nums.push(m) - 1}}`);
  if (nums.length) {
    const g = exact.get(gen);
    if (g) return g[col].replace(/\{(\d+)\}/g, (_, i: string) => nums[+i] ?? '');
  }
  /* Named slots, tried on the text as it is and then with its numbers as {0}, {1}… */
  for (const p of patterns) {
    const viaGen = !p.re.test(k);
    const m = viaGen ? (nums.length ? p.re.exec(gen) : null) : p.re.exec(k);
    if (!m) continue;
    const vals = Object.fromEntries(p.slots.map((s, i) => [s, m[i + 1]]));
    const out = p.t[col].replace(SLOT, (_, s: string) => tr(vals[s] ?? '', lang));
    return viaGen ? out.replace(/\{(\d+)\}/g, (_, i: string) => nums[+i] ?? '') : out;
  }
  return undefined;
}

/** Translate one piece of Polish text, keeping the spaces around it. */
export function tr(s: string, lang: Lang): string {
  if (lang === 'pl' || !/\p{L}/u.test(s)) return s;
  const c = cache[lang];
  const hit = c.get(s);
  if (hit !== undefined) return hit;
  const [, lead = '', core = '', tail = ''] = /^(\s*)([\s\S]*?)(\s*)$/.exec(s) ?? [];
  const k = norm(core);
  const t = lookup(k, lang);
  if (t === undefined && /\p{L}/u.test(k) && !known.has(k)) missing.add(k);
  const out = t === undefined ? s : lead + t + tail;
  c.set(s, out);
  return out;
}

/** Translate an element's children. Returns an array to spread back into createElement. */
export function trChildren(children: ReactNode, lang: Lang): ReactNode[] {
  if (children === undefined || children === null) return [];
  const list = Array.isArray(children) ? (children as ReactNode[]) : [children];
  if (lang === 'pl') return list;
  const opaque: ReactNode[] = [];
  let joined = '';
  for (const ch of list) {
    if (ch === null || ch === undefined || typeof ch === 'boolean') continue;
    if (typeof ch === 'string' || typeof ch === 'number') joined += ch;
    else joined += `<${opaque.push(ch) - 1}>`;
  }
  if (!opaque.length) return joined ? [tr(joined, lang)] : list;
  const k = norm(joined);
  if (!/\p{L}/u.test(k.replace(/<\d+>/g, ''))) return list;
  const whole = lookup(k, lang);
  if (whole !== undefined)
    return whole
      .split(/<(\d+)>/)
      .map((part, i) => (i % 2 ? opaque[+part] : part))
      .filter(p => p !== '');
  const before = missing.size;
  const out = list.map(ch => (typeof ch === 'string' ? tr(ch, lang) : ch));
  if (missing.size > before) missing.add(k);
  return out;
}
