import { useEffect, useState } from 'react';
import { TABS } from '@/app/routes';
import type { Route } from '@/app/routes';
import { CHAPTERS, beatOf, chapterOf } from '@/story/chapters';
import { coach, clearCoach } from '@/story/coach';
import type { Navigation } from '@/app/hooks/useNavigation';
import type { Sheet } from '@/types';

/**
 * The guided story: which chapter is open, the last beat reached in it, the chapter picker,
 * and the coach marks that point at what to tap next.
 */
export function useStory({
  nav,
  sheet,
  onReset,
}: {
  nav: Navigation;
  sheet: Sheet | null;
  onReset: () => void;
}) {
  const { route } = nav;
  const [tour, setTour] = useState<'intro' | 'outro' | null>(null);
  const [guided, setGuided] = useState(false);
  const [chap, setChap] = useState(() => Math.max(0, chapterOf(route)));

  // Landing on a screen outside the open chapter opens the chapter that screen belongs to.
  const [chapRoute, setChapRoute] = useState<Route>(route);
  if (chapRoute !== route) {
    setChapRoute(route);
    const k = chapterOf(route);
    if (beatOf(chap, route) < 0 && !TABS.some(t => t[0] === route) && k >= 0 && k !== chap) setChap(k);
  }

  // The furthest beat seen in this chapter, so "back to the story" returns there.
  const [seen, setSeen] = useState({ chap, beat: 0 });
  const beat = beatOf(chap, route);
  if (beat >= 0 ? seen.chap !== chap || seen.beat !== beat : seen.chap !== chap)
    setSeen({ chap, beat: Math.max(0, beat) });
  const lastBeat = seen.beat;

  const explore = () => {
    setTour(null);
    setGuided(false);
  };
  const goChap = (k: number) => {
    const ch = CHAPTERS[k];
    try {
      history.pushState({ chap: k }, '', '#' + ch.r[0]);
    } catch {}
    onReset();
    setTour(null);
    setGuided(true);
    setChap(k);
    nav.go(ch.r[0], ch.p);
    nav.clearHistory();
    window.scrollTo(0, 0);
    setTimeout(() => {
      const sc = document.querySelector('.phone .scroll');
      sc && (sc.scrollTop = 0);
    }, 0);
  };
  const step = (d: number) => {
    if (chap + d >= CHAPTERS.length) {
      setTour('outro');
      return;
    }
    goChap(Math.max(0, chap + d));
  };

  useEffect(() => {
    if (!guided || tour || (sheet && (sheet.tech || sheet.stage !== 0))) return;
    const run = () => coach(chap, route);
    const t = setTimeout(run, sheet ? 440 : route === 'lock' ? 4200 : 520);
    window.addEventListener('coach', run);
    return () => {
      clearTimeout(t);
      window.removeEventListener('coach', run);
      clearCoach();
    };
  }, [guided, tour, sheet, chap, route]);
  return { chap, lastBeat, tour, setTour, goChap, step, guided, explore };
}
export type Story = ReturnType<typeof useStory>;
