import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { edgeBack, leave } from '@/app/gestures';
import { Island } from '@/app/Island';
import { LangContext, useAppLang } from '@/i18n/lang';
import { FULL, TABOF, TABS, Wrap, isFlow, screenFor } from '@/app/routes';
import { SheetHost } from '@/app/SheetHost';
import { StoryBar, TabBar, Toast, TopBar } from '@/app/chrome';
import { useNavigation } from '@/app/hooks/useNavigation';
import { useStageZoom } from '@/app/hooks/useStageZoom';
import { useStory } from '@/app/hooks/useStory';
import { useStoryKeys } from '@/app/hooks/useStoryKeys';
import { useToast } from '@/app/hooks/useToast';
import { StoryPanel } from '@/story/StoryPanel';
import { DadPhone, useTwoPhones } from '@/screens/family/Permission';
import { dadStatus } from '@/data/demo';
import { Scenes, Tour } from '@/story/Tour';
import { TechPanel } from '@/tech/TechPanel';
import { Icon } from '@/ui/icons';
import { Wm } from '@/ui/primitives';
import type { Ctx, Persona, Sheet as SheetState, SheetRequest } from '@/types';

/**
 * The wallet opens in free exploration. A chapter or a second phone can share the stage.
 * On phones only the phone shows, with the story folded into a bar.
 */
export function App() {
  const nav = useNavigation();
  const lang = useAppLang();
  const { route, s } = nav;
  const toast = useToast();
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [phoneEl, setPhoneEl] = useState<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeSheet = (cb?: unknown) =>
    leave(
      document.querySelector('.phone .sheet'),
      document.querySelector('.phone .sheet-bg'),
      'translateY(100%)',
      240,
      () => {
        setSheet(null);
        typeof cb === 'function' && cb();
      },
    );
  const story = useStory({
    nav,
    sheet,
    onReset: () => {
      setSheet(null);
      toast.clear();
    },
  });
  useStoryKeys({ enabled: story.guided && !story.tour && !sheet, step: story.step, kbdRef: nav.kbdRef });
  useStageZoom();

  /** Navigate and start a fresh back stack (tabs, the wordmark, the story panel). */
  const goFresh = (r: string, p?: Persona) => {
    nav.clearHistory();
    nav.go(r, p);
  };
  const openHow = () => setSheet({ tech: true });
  const c: Ctx = {
    s,
    go: nav.go,
    back: nav.back,
    set: nav.set,
    toast: toast.show,
    ask: (q: string) => {
      nav.set({ q });
      nav.go('assistant');
    },
    confirm: (o: SheetRequest) => setSheet({ ...o, stage: 0 }),
    pay: (o: SheetRequest) => setSheet({ ...o, pay: true, m: 0, stage: 0 }),
  };

  // A new screen starts at the top with the large title showing.
  const [compact, setCompact] = useState(false);
  const [scrolledRoute, setScrolledRoute] = useState(route);
  if (scrolledRoute !== route) {
    setScrolledRoute(route);
    setCompact(false);
  }
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [route]);

  const Screen = screenFor(route);
  const isTab = TABS.some(t => t[0] === route) || route === 'easy';
  const tata = s.persona === 'tata';

  const two = useTwoPhones();
  const pair =
    two &&
    (route === 'member-tata' ||
      (['calendar', 'family', 'consents', 'access-log'].includes(route) && dadStatus(s) !== 'none'));
  const showMenu = () => story.setTour('intro');
  const openScene = (r: string) => {
    story.explore();
    goFresh(r, 'anna');
    toast.clear();
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
  const phone = (
    <div
      ref={setPhoneEl}
      className="phone"
      lang={lang}
      role="region"
      aria-label={pair ? 'Telefon Anny' : 'Prototyp aplikacji'}
    >
      <Island c={c} route={route} full={FULL.has(route)} />
      <LangContext value={lang}>
        <div
          className={
            'app absolute inset-0 flex flex-col [font-family:"Inter",_system-ui,_sans-serif] [font-optical-sizing:auto] [font-feature-settings:"calt",_"ss03",_"cv11"] [-webkit-font-smoothing:antialiased] bg-bg' +
            (compact ? ' compact' : '')
          }
        >
          <div className="[@media(max-width:960px)]:hidden! h-12.5 flex-none flex justify-between items-end p-[0_30px_6px] text-[14px] font-semibold text-ink [@media(max-width:960px)_and_(min-width:641px)]:[.stage.wide_&]:flex!">
            <span>15:40</span>
            <span className="flex gap-1.5 items-center">
              <Icon name="wifi" size={15} /> 82%
            </span>
          </div>
          {FULL.has(route) ? (
            <Wrap key={route} f={Screen} c={c} d="full" />
          ) : (
            <>
              <TopBar
                isTab={isTab}
                tata={tata}
                route={route}
                go={nav.go}
                back={nav.back}
                clearHistory={nav.clearHistory}
                openHow={openHow}
                openMenu={showMenu}
                unread={s.mail ? s.mail.filter(x => x.unread).length : s.inboxNew}
              />
              <div
                className={
                  'scroll flex-1 min-h-0 overflow-y-auto overflow-x-hidden scrollbar-none [&::-webkit-scrollbar]:hidden px-[18px] pt-1.5 pb-6 [&.edge]:overflow-hidden' +
                  (tata || isFlow(route) ? ' notab' : '')
                }
                ref={scrollRef}
                style={s.fs && s.fs !== 1 ? ({ '--fs': s.fs } as CSSProperties) : undefined}
                onPointerDown={e => !isTab && edgeBack(e, nav.back)}
                onScroll={e => {
                  const el = e.currentTarget as HTMLElement;
                  const st = el.scrollTop;
                  el.parentElement?.classList.toggle('scrolled', st > 4);
                  const v = st > 48;
                  if (v !== compact) setCompact(v);
                }}
              >
                <Wrap key={route} f={Screen} c={c} d={nav.dir} />
              </div>
              {!tata && !isFlow(route) && (
                <TabBar route={route} curTab={TABOF(route)} go={nav.go} clearHistory={nav.clearHistory} />
              )}
            </>
          )}
          {story.guided && (
            <StoryBar
              route={route}
              chap={story.chap}
              lastBeat={story.lastBeat}
              go={nav.go}
              step={story.step}
              openHow={openHow}
              menu={showMenu}
            />
          )}
          {toast.view && <Toast view={toast.view} onClose={toast.clear} />}
          {sheet && (
            <SheetHost
              sheet={sheet}
              guided={story.guided}
              setSheet={setSheet}
              close={closeSheet}
              container={phoneEl}
              route={route}
              chap={story.chap}
              lastBeat={story.lastBeat}
              go={goFresh}
              step={story.step}
            />
          )}
        </div>
      </LangContext>
    </div>
  );

  return (
    <div className={`stage wide ${story.guided ? 'guided' : 'free'} ${pair ? 'paired' : ''}`}>
      <header className="top8">
        <button onClick={() => openScene('today')}>
          <Wm rz />
        </button>
        <div>
          <button onClick={openHow}>
            <Icon name="info" size={18} />
            Jak to działa
          </button>
          <button onClick={showMenu}>
            <Icon name="list" size={18} />
            Rozdziały
          </button>
          {story.guided && <button onClick={story.explore}>Zakończ przewodnik</button>}
        </div>
      </header>
      <main className="presentation">
        <aside className="rail">
          {story.guided ? (
            <StoryPanel
              i={story.chap}
              route={route}
              lastBeat={story.lastBeat}
              go={goFresh}
              step={story.step}
            />
          ) : pair ? (
            <div className="pair-guide">
              <h1>Pomoc za zgodą taty</h1>
              <p>Anna prosi o dostęp na swoim telefonie. Stanisław decyduje na drugim.</p>
              <p>Sprawdź, co zmienia się w kalendarzu Anny, gdy tata cofnie zgodę.</p>
              <button className="begin" onClick={() => openScene('today')}>
                <Icon name="left" size={19} />
                Wróć do portfela
              </button>
            </div>
          ) : (
            <div className="welcome">
              <h1>
                Twój portfel.
                <br />
                <span>Twoi bliscy.</span>
              </h1>
              <p>Wypróbuj mObywatela w roli Anny. Wybierz sprawę lub rozejrzyj się w aplikacji.</p>
              <Scenes open={openScene} />
              <button className="begin" onClick={() => story.goChap(0)}>
                <Icon name="route" size={20} />
                Zacznij historię Anny
              </button>
            </div>
          )}
        </aside>
        {phone}
        {pair ? (
          <DadPhone lang={lang} c={c} />
        ) : (
          story.guided && (
            <aside className="how-card" key={route}>
              <div className="flex items-center text-[14px] font-semibold text-signal-blue mb-3 gap-1.5">
                <Icon name="info" size={17} />
                Jak to działa na tym ekranie
              </div>
              <TechPanel route={route === 'share-city' ? 'share-min' : route} />
            </aside>
          )
        )}
      </main>
      <footer>Niezależna koncepcja na mObywatel Challenge · osoby i dane są fikcyjne</footer>
      {story.tour && <Tour story={story} open={openScene} />}
    </div>
  );
}
