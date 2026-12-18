import { useEffect, useRef, useState } from 'react';
import { TABS, isRoute } from '@/app/routes';
import type { Route } from '@/app/routes';
import type { AppState, Persona } from '@/types';

const startPersona = (r: string): Persona =>
  r === 'easy' ||
  r === 'easy-doc' ||
  r === 'easy-approve' ||
  r === 'easy-sign' ||
  r === 'easy-rx' ||
  r === 'easy-voice'
    ? 'tata'
    : 'anna';

export const hashRoute = () => {
  const h = (location.hash || '').slice(1);
  return isRoute(h) ? h : null;
};

/** The current screen, the back stack, the persona and the app state, kept in sync with the URL hash. */
export function useNavigation() {
  const [route, setRoute] = useState<Route>(() => hashRoute() || 'today');
  /** The back stack. Never rendered, so it lives in a ref. */
  const histRef = useRef<{ route: Route; persona: Persona }[]>([]);
  const [dir, setDir] = useState('tab');
  const [s, setS] = useState<AppState>(() => ({
    persona: startPersona(hashRoute() || 'today'),
    inboxNew: 2,
  }));
  /** Set when the next navigation comes from the keyboard, so the screen enters without a slide. */
  const kbdRef = useRef(false);

  const go = (r: string, persona?: Persona) => {
    if (!isRoute(r)) return;
    if (persona) setS(x => ({ ...x, persona, easy: persona === 'tata' }));
    setDir(kbdRef.current ? 'kbd' : TABS.some(t => t[0] === r) ? 'tab' : '');
    kbdRef.current = false;
    histRef.current = [...histRef.current.slice(-30), { route, persona: s.persona }];
    setRoute(r);
    try {
      history.replaceState(null, '', '#' + r);
    } catch {}
  };
  const back = () => {
    setDir('back');
    const h = histRef.current;
    const previous = h.at(-1);
    if (previous) setS(x => ({ ...x, persona: previous.persona, easy: previous.persona === 'tata' }));
    const p = previous?.route || (s.persona === 'tata' ? 'easy' : 'today');
    histRef.current = h.slice(0, -1);
    setRoute(p);
    try {
      history.replaceState(null, '', '#' + p);
    } catch {}
  };
  const set = (patch: Partial<AppState>) => setS(x => ({ ...x, ...patch }));
  const clearHistory = () => {
    histRef.current = [];
  };

  useEffect(() => {
    const f = () => {
      const r = hashRoute();
      if (r && r !== route) {
        setRoute(r);
        if (startPersona(r) === 'tata') setS(x => ({ ...x, persona: 'tata' }));
        if (TABS.some(t => t[0] === r) || r === 'member-tata') setS(x => ({ ...x, persona: 'anna' }));
      }
    };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, [route]);

  return { route, dir, s, setS, set, go, back, clearHistory, kbdRef };
}
export type Navigation = ReturnType<typeof useNavigation>;
