import { createContext, createElement, use, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';

/** The app speaks Polish by default; Ukrainian and English are a tap away. The story around the phone stays Polish. */
export type Lang = 'pl' | 'uk' | 'en';

export const LANGS: readonly { id: Lang; short: string; name: string }[] = [
  { id: 'pl', short: 'PL', name: 'Polski' },
  { id: 'uk', short: 'UA', name: 'Українська' },
  { id: 'en', short: 'EN', name: 'English' },
];

const KEY = 'mo-lang';
const isLang = (v: unknown): v is Lang => v === 'pl' || v === 'uk' || v === 'en';

function initial(): Lang {
  if (typeof window === 'undefined') return 'pl';
  const q = new URLSearchParams(window.location.search).get('lang');
  if (isLang(q)) return q;
  try {
    const v = window.localStorage.getItem(KEY);
    if (isLang(v)) return v;
  } catch {}
  return 'pl';
}

let current: Lang = initial();
const listeners = new Set<() => void>();

/** The app language, for code outside React (the coach marks match button labels). */
export const getLang = () => current;

export function setLang(l: Lang) {
  if (l === current) return;
  current = l;
  try {
    window.localStorage.setItem(KEY, l);
  } catch {}
  listeners.forEach(f => f());
}

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};

/** The chosen app language. Only App reads it; everything else reads LangContext. */
export const useAppLang = () => useSyncExternalStore(subscribe, getLang, () => 'pl' as Lang);

/**
 * The language text is shown in. It is Polish unless a provider says otherwise:
 * App sets it around the phone's own screens, and the story bar inside the phone sets it back to Polish.
 */
export const LangContext = createContext<Lang>('pl');
export const useLang = () => use(LangContext);

/** Text that is already in the right language (read back from the screen, or typed out word by word). */
export const Untranslated = ({ children }: { children: ReactNode }) =>
  createElement(LangContext, { value: 'pl' }, children);
