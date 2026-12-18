import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Actions, Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { List } from '@/components/ui/list';
import { Lead, Muted, Title } from '@/components/ui/typography';
import { LangContext, useLang } from '@/i18n/lang';
import type { Lang } from '@/i18n/lang';
import { Icon } from '@/ui/icons';
import { GRow, Label, Wm } from '@/ui/primitives';
import { appointment, dadStates, dadStatus, decisions, record } from '@/data/demo';
import type { Ctx } from '@/types';

const wide = typeof window !== 'undefined' && window.matchMedia('(min-width: 961px)');
function subscribe(listener: () => void) {
  if (!wide) return () => {};
  wide.addEventListener('change', listener);
  return () => wide.removeEventListener('change', listener);
}
export function useTwoPhones() {
  return useSyncExternalStore(subscribe, () => wide && wide.matches);
}

function Journal({ s }: Ctx) {
  const entries = s.activity?.filter(e => e.kind === 'family');
  if (!entries?.length) return null;
  return (
    <>
      <Label t="Historia dostępu" />
      <ol className="p-0 m-0 list-none bg-white rounded-[18px]">
        {entries.map((event, i) => (
          <li
            className="flex items-start gap-3 p-4 text-[15px] [&+li]:border-t [&+li]:border-hair [&+li]:border-solid [&+li]:border-x-0 [&+li]:border-b-0"
            key={entries.length - i}
          >
            <span className="text-ink-2 mt-0.5">
              <Icon name={event.decision === 'granted' ? 'check' : 'shield'} size={18} />
            </span>
            {decisions[event.decision]}
          </li>
        ))}
      </ol>
    </>
  );
}

function ReadAloud({ bodyRef }: { bodyRef: React.RefObject<HTMLDivElement | null> }) {
  const lang = useLang();
  const [reading, setReading] = useState(false);
  const [failed, setFailed] = useState(false);
  const voiceRef = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(
    () => () => {
      if (voiceRef.current) {
        voiceRef.current = null;
        window.speechSynthesis?.cancel();
      }
    },
    [],
  );
  if (failed) return <p role="status">Odczyt głosowy jest niedostępny w tej przeglądarce.</p>;
  return (
    <button
      className="flex items-center justify-center w-full text-base font-semibold gap-2 min-h-12"
      onClick={() => {
        if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
          setFailed(true);
          return;
        }
        if (reading) {
          voiceRef.current = null;
          window.speechSynthesis.cancel();
          setReading(false);
          return;
        }
        const msg = new SpeechSynthesisUtterance(bodyRef.current?.innerText);
        msg.lang = { pl: 'pl-PL', en: 'en-GB', uk: 'uk-UA' }[lang];
        msg.rate = 0.92;
        msg.onend = () => {
          if (voiceRef.current === msg) {
            voiceRef.current = null;
            setReading(false);
          }
        };
        msg.onerror = () => {
          if (voiceRef.current === msg) {
            voiceRef.current = null;
            setFailed(true);
          }
        };
        voiceRef.current = msg;
        setReading(true);
        window.speechSynthesis.speak(msg);
      }}
    >
      <Icon name="speaker" size={21} />
      {reading ? 'Zatrzymaj odczyt' : 'Przeczytaj mi to'}
    </button>
  );
}

export function DadDecision(c: Ctx) {
  const status = dadStatus(c.s);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [revoking, setRevoking] = useState(false);
  const pending = status === 'pending';
  const active = status === 'granted';
  const title = {
    none: 'Nie ma nowych próśb',
    pending: 'Czy Anna może widzieć Pana terminy?',
    granted: 'Anna widzi Pana terminy',
    declined: 'Prośba odrzucona',
    revoked: 'Zgoda cofnięta',
  }[status];
  return (
    <div className="dad-view">
      <div ref={bodyRef}>
        <div aria-live="polite" key={status} className="received">
          <Title className="text-[28px]">{title}</Title>
          <Card className="p-5 text-[18px] leading-snug">
            {pending || active ? (
              <>
                <div className="flex items-center gap-3 font-semibold mb-3">
                  <Icon name="people" size={22} />
                  Anna Nowicka
                </div>
                <div>Do 31 grudnia 2026 zobaczy tylko daty, godziny i nazwy wizyt w urzędach.</div>
                <p className="text-ink-2 mb-0">
                  Nie zobaczy dokumentów ani recept. Nie może niczego podpisać.
                </p>
              </>
            ) : (
              'Tylko Pan widzi swoje terminy. Anna nie ma dostępu.'
            )}
          </Card>
        </div>
        <div className="mt-4 mb-2 px-1 text-[17px] font-medium">
          <div className="text-sm text-ink-2 mb-1">Twój termin</div>
          {appointment}
        </div>
      </div>
      {pending && (
        <>
          <Actions>
            <Button data-grant onClick={() => record(c, { kind: 'family', decision: 'granted' })}>
              Tak, udostępnij terminy
            </Button>
            <Button variant="secondary" onClick={() => record(c, { kind: 'family', decision: 'declined' })}>
              Nie, odmawiam
            </Button>
          </Actions>
          <ReadAloud bodyRef={bodyRef} />
        </>
      )}
      {active &&
        (revoking ? (
          <Card className="mt-4 p-5">
            <div>Terminy znikną z kalendarza Anny od razu.</div>
            <Actions>
              <Button
                onClick={() => {
                  setRevoking(false);
                  record(c, { kind: 'family', decision: 'revoked' });
                }}
              >
                Potwierdzam cofnięcie
              </Button>
              <Button variant="secondary" onClick={() => setRevoking(false)}>
                Anuluj
              </Button>
            </Actions>
          </Card>
        ) : (
          <Actions>
            <Button variant="secondary" onClick={() => setRevoking(true)}>
              Cofnij zgodę
            </Button>
          </Actions>
        ))}
      {!pending && (
        <Button data-simple className="mt-3 w-full" onClick={() => c.go('easy', 'tata')}>
          Tryb prosty taty
        </Button>
      )}
      <Journal {...c} />
    </div>
  );
}

export function DadPhone({ c, lang }: { c: Ctx; lang: Lang }) {
  return (
    <LangContext value={lang}>
      <aside className="companion" lang={lang} aria-label="Telefon taty">
        <div className="flex justify-between px-7 pt-6 pb-3 font-semibold text-sm">
          <span>15:40</span>
          <span className="flex items-center gap-2">
            <Icon name="wifi" size={15} />
            82%
          </span>
        </div>
        <div className="flex items-center justify-between mx-5 min-h-13">
          <Wm />
          <b>Telefon taty</b>
        </div>
        <div className="overflow-y-auto scrollbar-none flex-1 p-5 pt-2">
          <DadDecision {...c} />
        </div>
      </aside>
    </LangContext>
  );
}

export function MemberTata(c: Ctx) {
  const two = useTwoPhones();
  const [dad, setDad] = useState(false);
  const status = dadStatus(c.s);
  const active = status === 'granted';
  const pending = status === 'pending';
  return (
    <div>
      {!two && (
        <div className="role-switch">
          <button aria-pressed={!dad} onClick={() => setDad(false)}>
            Telefon Anny
          </button>
          <button
            data-switch-dad={(status !== 'none' && !dad) || undefined}
            aria-pressed={dad}
            onClick={() => setDad(true)}
          >
            Telefon taty
          </button>
        </div>
      )}
      {dad && !two ? (
        <DadDecision {...c} />
      ) : (
        <>
          <div className="text-ink-2 text-sm mt-2">Tata, 71 lat, Sandomierz</div>
          <Title>Stanisław Nowicki</Title>
          <Card className="p-5">
            <div
              className="flex items-center gap-3 font-semibold text-lg leading-tight [&>svg]:shrink-0"
              role="status"
            >
              <span className={active ? 'text-green' : 'text-ink-2'}>
                <Icon name={active ? 'check' : 'lock'} size={21} />
              </span>
              <span>{dadStates[status]}</span>
            </div>
            {active ? (
              <div className="received mt-4 text-base bg-green-soft text-green font-medium p-3 rounded-xl">
                {appointment}
              </div>
            ) : (
              <p className="text-base mb-0">
                Tata może udostępnić Ci terminy wizyt w urzędach do 31 grudnia 2026.
              </p>
            )}
            <p className="mb-0 text-[15px] text-ink-2">Dokumenty, recepty i podpis pozostają prywatne.</p>
          </Card>
          {pending ? (
            <Lead className="mt-4">
              {two
                ? 'Tata może teraz odpowiedzieć na drugim telefonie.'
                : 'Wybierz „Telefon taty”, żeby odpowiedzieć.'}
            </Lead>
          ) : (
            !active && (
              <Actions>
                <Button data-request onClick={() => record(c, { kind: 'family', decision: 'pending' })}>
                  {status === 'none' ? 'Poproś o dostęp do terminów' : 'Poproś ponownie'}
                </Button>
              </Actions>
            )
          )}
          <Label t="Wspólne" />
          <List>
            <GRow ic="list" t="Kalendarz rodziny" onClick={() => c.go('calendar')} />
            <GRow ic="phone" t="Zadzwoń do taty" onClick={() => c.go('easy-call', 'anna')} />
          </List>
          <Journal {...c} />
          <Muted as="p" className="mt-4">
            Tata może cofnąć zgodę w każdej chwili.
          </Muted>
        </>
      )}
    </div>
  );
}
