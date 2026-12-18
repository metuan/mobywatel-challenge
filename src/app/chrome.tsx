import { useEffect, useState } from 'react';
import { FULL, TABS } from '@/app/routes';
import type { Route } from '@/app/routes';
import { BEATS, CHAPTERS, beatOf } from '@/story/chapters';
import { LangContext, Untranslated, useLang } from '@/i18n/lang';
import { tr } from '@/i18n/translate';
import { Icon } from '@/ui/icons';
import { Wm } from '@/ui/primitives';
import type { Persona } from '@/types';

/* The phone's own chrome around the current screen: top bar, tab bar, the story bar on small screens and the toast. */

/** Wordmark or "back" on the left, the screen title once scrolled, and "how it works" plus the profile on the right. */
export function TopBar({
  isTab,
  tata,
  route,
  go,
  back,
  clearHistory,
  openHow,
  openMenu,
  unread,
}: {
  isTab: boolean;
  tata: boolean;
  route: Route;
  go: (r: string, p?: Persona) => void;
  back: () => void;
  clearHistory: () => void;
  openHow: () => void;
  openMenu: () => void;
  unread: number;
}) {
  const lang = useLang();
  // The title that fades into the bar once the large heading scrolls away, read from the screen's h1.
  const [title, setTitle] = useState('');
  useEffect(() => {
    const readTitle = () => {
      const h = document.querySelector('.phone .scroll h1');
      const x = h ? (h.textContent || '').trim() : '';
      setTitle(x.length > 26 ? x.slice(0, 24).replace(/\s+\S*$/, '') + '…' : x);
    };
    readTitle();
    const observer = new MutationObserver(readTitle);
    const scroller = document.querySelector('.phone .scroll');
    if (scroller) observer.observe(scroller, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [route, lang]);
  return (
    <div className="topbar">
      {isTab ? (
        <button
          className="wordmark"
          onClick={() => {
            clearHistory();
            go(tata ? 'easy' : 'today');
          }}
        >
          <Wm />
        </button>
      ) : (
        <button className="back" onClick={back}>
          <Icon name="left" size={20} />
          <span>Wstecz</span>
        </button>
      )}
      {!tata && (
        <span className="compact-title">
          <Untranslated>{isTab ? tr(TABS.find(t => t[0] === route)?.[1] ?? '', lang) : title}</Untranslated>
        </span>
      )}
      <div className="top-tools">
        {route === 'today' ? (
          <>
            <button onClick={() => go('search')} aria-label="Szukaj albo zapytaj">
              <Icon name="search" size={19} />
            </button>
            <button className="mail" aria-label={'Skrzynka, nowe: ' + unread} onClick={() => go('inbox')}>
              <Icon name="inbox" size={19} />
              {unread > 0 && <span />}
            </button>
            <button className="demo-link" onClick={openMenu}>
              <svg width="17" height="17" viewBox="0 0 18 18" aria-hidden="true">
                <circle cx="9" cy="9" r="7.8" fill="none" stroke="currentColor" strokeWidth="1.25" />
                <path d="M7 5.5v7L12 9z" fill="currentColor" />
              </svg>
              Demo
            </button>
          </>
        ) : (
          <>
            <button aria-label="Jak to działa" onClick={openHow}>
              <Icon name="info" size={19} />
            </button>
            {tata ? (
              <button onClick={() => go('today', 'anna')}>Zwykły widok</button>
            ) : (
              <button
                className="avatar-btn"
                aria-label="AN · Profil i ustawienia"
                onClick={() => go('profile')}
              >
                AN
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** The tab bar with a pill that slides to the current tab. */
export function TabBar({
  route,
  curTab,
  go,
  clearHistory,
}: {
  route: Route;
  curTab: string;
  go: (r: string) => void;
  clearHistory: () => void;
}) {
  return (
    <nav className="tabbar" aria-label="Główne">
      <i
        aria-hidden="true"
        style={{
          transform: `translateX(${
            Math.max(
              0,
              TABS.findIndex(t => t[0] === curTab),
            ) * 100
          }%)`,
        }}
      ></i>
      {TABS.map(([r, t, ic]) => (
        <button
          key={r}
          aria-current={curTab === r && route !== 'profile' ? 'page' : undefined}
          onClick={() => {
            clearHistory();
            go(r);
          }}
        >
          <Icon name={ic} size={21} />
          <span>{t}</span>
        </button>
      ))}
    </nav>
  );
}

/** On phones the story panel collapses into this bar: chapter, step, and "next chapter". */
export function StoryBar({
  route,
  chap,
  lastBeat,
  go,
  step,
  openHow,
  menu,
}: {
  menu: () => void;
  route: Route;
  chap: number;
  lastBeat: number;
  go: (r: string, p?: Persona) => void;
  step: (d: number) => void;
  openHow: () => void;
}) {
  return (
    <LangContext value="pl">
      <div lang="pl" className={'mstory' + (FULL.has(route) ? ' takeover' : '')}>
        <button onClick={menu} aria-label="Rozdziały">
          <Icon name="list" size={19} />
        </button>
        <button
          className="story-info"
          onClick={() => {
            const h = beatOf(chap, route);
            if (h < 0) go(BEATS[chap][lastBeat][0], CHAPTERS[chap].p);
            else openHow();
          }}
        >
          <b>
            {chap + 1}/{CHAPTERS.length} · {CHAPTERS[chap].t}
          </b>
          <span>
            {beatOf(chap, route) < 0 ? 'Wróć do historii' : `Krok ${lastBeat + 1} z ${BEATS[chap].length}`}
          </span>
        </button>
        <button
          className="ms-next"
          aria-label={chap === CHAPTERS.length - 1 ? 'Zakończ historię' : 'Następny rozdział'}
          onClick={() => step(1)}
        >
          <span>{chap === CHAPTERS.length - 1 ? 'Koniec' : 'Dalej'}</span>
          <Icon name="chevron" size={19} />
        </button>
      </div>
    </LangContext>
  );
}

/** The status toast, with an optional "Cofnij" (undo). */
export function Toast({ view, onClose }: { view: { t: string; undo?: () => void }; onClose: () => void }) {
  return (
    <div
      className={
        'toast absolute left-4 right-4 text-white z-50 [box-shadow:var(--shadow)] motion-safe:animate-[toast-in_0.34s_var(--ease-out)_both] [backdrop-filter:blur(10px)] bottom-23 bg-ink rounded-[999px] p-[12px_18px] text-[14px] [@media(max-width:960px)]:bottom-37.5 [@media(prefers-reduced-transparency:reduce)]:[backdrop-filter:none]! [@media(prefers-reduced-transparency:reduce)]:[-webkit-backdrop-filter:none]! [&.has-undo]:flex [&.has-undo]:items-center [&.has-undo]:gap-3.5 [&.has-undo]:p-[8px_8px_8px_18px]' +
        (view.undo ? ' has-undo' : '')
      }
      role="status"
    >
      {view.t}
      {view.undo && (
        <button
          className="inline-flex items-center gap-1.5 [background:rgb(255_255_255_/_14%)] text-white rounded-[999px] p-[7px_12px] text-[13.5px] font-semibold whitespace-nowrap [transition:transform_0.16s_var(--out)] [&:active]:transform-[scale(0.97)]"
          onClick={() => {
            view.undo?.();
            onClose();
          }}
        >
          <Icon name="undo" size={15} /> Cofnij
        </button>
      )}
    </div>
  );
}
