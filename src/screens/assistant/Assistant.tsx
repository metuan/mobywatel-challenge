import { Caption, Muted, Subtitle, Title } from '@/components/ui/typography';
import { List, ListRow, ListRowContent, ListRowDescription, ListRowTitle } from '@/components/ui/list';
import { LocalSheet } from '@/ui/LocalSheet';
import { Toggle } from '@/ui/primitives';
import type { IconName } from '@/ui/icons';
import { Button } from '@/components/ui/button';
import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '@/lib/env';
import { Icon } from '@/ui/icons';
import { Typed } from '@/ui/primitives';
import type { Ctx } from '@/types';

/** A canned assistant answer, picked by matching the question against `k`. */
interface Answer {
  k?: RegExp;
  a: string;
  src: string[];
  act?: [label: string, route: string];
}

type Message =
  { me: string; ai?: undefined; typing?: undefined } | { me?: undefined; ai: Answer; typing: boolean };

/** Where an answer comes from: page, site and what the page says, in plain words. */
const SOURCES: Record<string, [host: string, said: string]> = {
  'gov.pl: zameldowanie': ['gov.pl', 'Jak zameldować się na pobyt stały lub czasowy, także przez internet.'],
  'Ustawa o ewidencji ludności, art. 28': [
    'isap.sejm.gov.pl',
    'Masz 30 dni od przeprowadzki, żeby się zameldować w nowym miejscu.',
  ],
  'gov.pl: zgłoszenie urodzenia': [
    'gov.pl',
    'Narodziny dziecka zgłaszasz w ciągu 21 dni, także przez internet.',
  ],
  'ZUS: 800+': ['zus.pl', 'Wniosek o 800+ składasz w ZUS. Świadczenie przysługuje do 18. urodzin dziecka.'],
  'pacjent.gov.pl: Centralna e-Rejestracja': [
    'pacjent.gov.pl',
    'Wizyty na NFZ u wybranych specjalistów zarezerwujesz przez internet, z e-skierowaniem.',
  ],
  'Rejestr Dowodów Osobistych': ['Twoje dane w rejestrze', 'Daty ważności dowodów Twoich i Twoich bliskich.'],
  'podatki.gov.pl': [
    'podatki.gov.pl',
    'Jak czytać pisma z urzędu skarbowego i w jakim terminie odpowiedzieć.',
  ],
  'Gdzie się ukryć (Straż Pożarna)': [
    'gov.pl',
    'Mapa schronów i miejsc doraźnego schronienia, prowadzona przez Państwową Straż Pożarną.',
  ],
  'Poradnik bezpieczeństwa': [
    'gov.pl',
    'Co robić w czasie alarmu: schronienie, łączność, kontakt z bliskimi.',
  ],
  'gov.pl': ['gov.pl', 'Strona główna usług publicznych.'],
};

/** What the assistant may look at. Health and location stay off unless the visitor turns them on. */
const SEE: [k: string, t: string, s: string][] = [
  ['docs', 'Dokumenty i ich terminy', 'Dowody, paszporty, prawo jazdy'],
  ['cases', 'Sprawy w toku', 'Wnioski i ich etapy'],
  ['mail', 'Pisma z urzędów', 'Tylko te w Skrzynce'],
  ['health', 'Dane o zdrowiu', 'Recepty, skierowania, wyniki'],
  ['place', 'Lokalizacja', 'Tylko do pokazania drogi'],
];
const SEE0: Record<string, boolean> = { docs: true, cases: true, mail: true, health: false, place: false };

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const PROMISES: [IconName, string, string][] = [
  ['shield', 'Twoje dane zostają w państwowych systemach', 'Asystent czyta je tylko wtedy, gdy pytasz.'],
  ['lock', 'Nie uczymy na nich modelu', 'Twoje pytania nie trafiają do firm, które tworzą AI.'],
  ['x', 'Wyłączysz go jednym ruchem', 'W „Co widzi asystent?” albo w Moich zgodach.'],
];

const FAQ: [string, string][] = [
  ['Czy moje pytania uczą model?', 'Nie. Rozmowy nie są używane do trenowania żadnego modelu.'],
  ['Jak długo pamiętasz rozmowę?', '30 dni, żebyś mógł do niej wrócić. Możesz ją usunąć wcześniej.'],
  ['Kto widzi moje pytania?', 'Tylko Ty. Urzędnik zobaczy wniosek dopiero, gdy go potwierdzisz.'],
];

/* Each intent also knows a few English and Ukrainian words, so a typed question works in any app language. */
const INTENTS: (Answer & { k: RegExp })[] = [
  {
    k: /(przeprowadz|melduj|zamelduj|adres|mov|address|переїзд|переїж|адрес|прописк)/i,
    a: 'Przy przeprowadzce w Krakowie musisz się zameldować w ciągu 30 dni. Mogę od razu przygotować zameldowanie, zmianę lekarza rodzinnego, miejsca głosowania i adresu w dowodzie rejestracyjnym. Nic nie wyślę bez Twojego potwierdzenia.',
    src: ['gov.pl: zameldowanie', 'Ustawa o ewidencji ludności, art. 28'],
    act: ['Przygotuj przeprowadzkę', 'move-1'],
  },
  {
    k: /(dziec|urodz|800|narodz|baby|birth|child|дитин|народи|пологи)/i,
    a: 'Gratulacje! Masz 21 dni na zgłoszenie narodzin. Razem z tym mogę przygotować 800+ i zgłoszenie do NFZ.',
    src: ['gov.pl: zgłoszenie urodzenia', 'ZUS: 800+'],
    act: ['Zacznij pakiet „Nowe dziecko”', 'baby-1'],
  },
  {
    k: /(lekarz|kardiolog|wizyt|skierow|doctor|cardio|appointment|referral|лікар|кардіолог|візит|направлен)/i,
    a: 'Masz e-skierowanie do kardiologa dla Zosi. Najbliższy wolny termin to 15 grudnia.',
    src: ['pacjent.gov.pl: Centralna e-Rejestracja'],
    act: ['Zarezerwuj wizytę', 'visit-1'],
  },
  {
    k: /(dow[oó]d|ważn|wazn|\bid\b|expir|valid|посвідч|документ|спливає)/i,
    a: 'Twój dowód osobisty jest ważny do 12 maja 2031. Tata ma dowód ważny do 26 stycznia 2027, więc warto złożyć wniosek w grudniu.',
    src: ['Rejestr Dowodów Osobistych'],
    act: ['Zobacz terminy taty', 'member-tata'],
  },
  {
    k: /(pismo|list|urz[aą]d skarb|wezwan|letter|tax|лист|податков)/i,
    a: 'Zrób zdjęcie pisma, a wyjaśnię je prostym językiem i podam termin.',
    src: ['podatki.gov.pl'],
    act: ['Zrób zdjęcie', 'letter-1'],
  },
  {
    k: /(alarm|syren|schron|bezpiecz|alert|siren|shelter|safe|тривог|сирен|укрит|безпек)/i,
    a: 'Najbliższe schronienie to ul. Dekerta 24, 240 m od domu, czynne całą dobę. Trasa działa bez internetu.',
    src: ['Gdzie się ukryć (Straż Pożarna)', 'Poradnik bezpieczeństwa'],
    act: ['Pokaż schronienie', 'alert-shelter'],
  },
];

export function Assistant(c: Ctx) {
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [srcOf, setSrcOf] = useState<Answer | null>(null);
  const [seeOpen, setSeeOpen] = useState(false);
  const see = c.s.aiSee || SEE0;
  const endRef = useRef<HTMLDivElement>(null);
  const ask = (text: string) => {
    const it = INTENTS.find(i => i.k.test(text));
    const ans: Answer = it || {
      a: 'Na to pytanie nie mam jeszcze pewnej odpowiedzi. Zobacz informacje na gov.pl albo połącz się z konsultantem.',
      src: ['gov.pl'],
      act: ['Porozmawiaj z konsultantem', 'about'],
    };
    if (!c.s.aiOk) c.set({ aiOk: true });
    setMsgs(m => [...m, { me: text }]);
    setBusy(true);
    setTimeout(
      () => {
        setBusy(false);
        setMsgs(m => [...m, { ai: ans, typing: true }]);
      },
      reducedMotion() ? 0 : 900,
    );
  };
  const fin = (i: number) => setMsgs(m => m.map((x, j) => (j === i && x.ai ? { ...x, typing: false } : x)));
  useEffect(() => {
    if (c.s.q) {
      // A question typed on another screen arrives through the app state: ask it once, on arrival.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      ask(c.s.q);
      c.set({ q: null });
    }
  }, []);
  useEffect(() => {
    endRef.current && endRef.current.scrollIntoView({ block: 'end' });
  }, [msgs, busy]);
  return (
    <div className="flex flex-col gap-3">
      <Title>Asystent</Title>
      <p className="text-[12.5px] text-ink-2 text-left m-0">
        Odpowiadam na podstawie stron gov.pl i Twoich danych. Mogę się mylić. Niczego nie wysyłam bez Twojego
        „Potwierdź”.{' '}
        <button
          type="button"
          className="see-link font-semibold text-ink underline underline-offset-[3px] decoration-hair-2"
          onClick={() => setSeeOpen(true)}
        >
          Co widzi asystent?
        </button>
      </p>
      {!c.s.aiOk && msgs.length === 0 && (
        <div className="promises rounded-[22px] bg-surface p-4 motion-safe:animate-[fade-up_0.3s_var(--ease-out)_both]">
          <div className="font-semibold text-[16px] mb-2.5">Zanim zapytasz</div>
          <ul className="m-0 p-0 list-none grid gap-3">
            {PROMISES.map(([ic, t, s2]) => (
              <li key={t} className="flex gap-3 items-start">
                <span className="size-8 rounded-full bg-fill grid place-items-center flex-none">
                  <Icon name={ic} size={16} />
                </span>
                <span>
                  <span className="block text-[14.5px] font-medium leading-snug">{t}</span>
                  <span className="block text-[13px] text-ink-2 leading-snug mt-0.5">{s2}</span>
                </span>
              </li>
            ))}
          </ul>
          <Button variant="secondary" className="mt-3.5" onClick={() => c.set({ aiOk: true })}>
            Rozumiem
          </Button>
        </div>
      )}
      {msgs.length === 0 && (
        <div className="flex flex-col gap-2">
          {[
            'Przeprowadzam się w grudniu',
            'Urodziło mi się dziecko',
            'Kiedy wygasa dowód taty?',
            'Dostałam pismo z urzędu',
          ].map(t => (
            <button
              key={t}
              className="p-[14px_16px] text-[15px] font-medium [border:0] rounded-[22px]! [box-shadow:none]! bg-white [transition:background-color_0.12s,_transform_0.16s_var(--out)] [&:active]:bg-fill!"
              onClick={() => ask(t)}
            >
              {t}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-col gap-3">
        {msgs.map((m, i) =>
          m.ai === undefined ? (
            <div
              key={i}
              className="msg max-w-[88%] p-[12px_15px] rounded-[22px] text-[15px] [&&.ai]:self-start [&.ai]:[border:0] [&.ai]:rounded-[22px]! [&.ai]:[box-shadow:none]! [&&.ai]:bg-white [&.msg]:self-end [&.msg]:bg-ink [&.msg]:text-white [&.msg]:[border-bottom-right-radius:8px]"
            >
              {m.me}
            </div>
          ) : (
            <div
              key={i}
              className="msg max-w-[88%] p-[12px_15px] rounded-[22px] text-[15px] [&&.ai]:self-start [&.ai]:[border:0] [&.ai]:rounded-[22px]! [&.ai]:[box-shadow:none]! [&&.ai]:bg-white ai"
            >
              {m.typing ? <Typed text={m.ai.a} onDone={() => fin(i)} /> : m.ai.a}
              {!m.typing && (
                <>
                  <button
                    type="button"
                    className="src-btn mt-2.5 inline-flex items-center gap-2 h-8 pl-1.5 pr-3 rounded-full bg-bg text-[13px] font-medium text-ink-2 motion-safe:animate-[fadeUp_0.25s_var(--out)] motion-safe:active:scale-[0.97]"
                    onClick={() => setSrcOf(m.ai)}
                  >
                    <span className="flex -space-x-1.5">
                      {m.ai.src.slice(0, 3).map(x => (
                        <span
                          key={x}
                          className="size-5 rounded-full bg-surface grid place-items-center text-[9px] font-bold text-ink [box-shadow:0_0_0_1.5px_var(--bg)]"
                          aria-hidden="true"
                        >
                          {(SOURCES[x]?.[0] || x).charAt(0).toUpperCase()}
                        </span>
                      ))}
                    </span>
                    Źródła · {m.ai.src.length}
                  </button>
                  {m.ai.act && (
                    <Button
                      className="animate-[fadeUp_0.25s_var(--out)] mt-2.5 p-[11px]"

                      onClick={() => c.go(m.ai.act![1])}
                    >
                      {m.ai.act[0]}
                    </Button>
                  )}
                </>
              )}
            </div>
          ),
        )}
        {busy && (
          <div className="msg max-w-[88%] p-[12px_15px] rounded-[22px] text-[15px] [&&.ai]:self-start [&.ai]:[border:0] [&.ai]:rounded-[22px]! [&.ai]:[box-shadow:none]! [&&.ai]:bg-white ai [&.msg]:inline-flex [&.msg]:items-center [&.msg]:gap-2.5 [&.msg]:self-start [&.msg]:text-ink-2 [&.msg]:text-[13.5px]">
            <span className="inline-flex gap-1 [&_i]:w-1.5 [&_i]:h-1.5 [&_i]:rounded-[50%] [&_i]:bg-ink-faint [&_i]:animate-[td_1s_ease-in-out_infinite] [&_i:nth-child(2)]:[animation-delay:0.15s] [&_i:nth-child(3)]:[animation-delay:0.3s] motion-reduce:[&_i]:animate-none">
              <i></i>
              <i></i>
              <i></i>
            </span>
            <span className="tw">Szukam w gov.pl…</span>
          </div>
        )}
      </div>
      <div ref={endRef}></div>
      <LocalSheet open={!!srcOf} title="Źródła" onClose={() => setSrcOf(null)}>
        <Subtitle className="mb-1">Źródła</Subtitle>
        <Muted as="p" className="mt-0 mb-3">
          Odpowiedź powstała tylko z tych miejsc. Stan na 24 listopada 2026.
        </Muted>
        <List>
          {(srcOf?.src || []).map(x => (
            <ListRow key={x} className="items-start">
              <span className="size-8 rounded-[10px] bg-fill grid place-items-center flex-none text-[12px] font-bold">
                {(SOURCES[x]?.[0] || x).charAt(0).toUpperCase()}
              </span>
              <ListRowContent>
                <Caption as="div">{SOURCES[x]?.[0] || 'gov.pl'}</Caption>
                <ListRowTitle>{cap(x.replace(/^[^:]+: /, ''))}</ListRowTitle>
                <ListRowDescription>{SOURCES[x]?.[1]}</ListRowDescription>
              </ListRowContent>
            </ListRow>
          ))}
        </List>
        <Caption className="mt-3">
          Asystent może się mylić. Przy ważnych terminach sprawdź źródło albo zapytaj urząd.
        </Caption>
      </LocalSheet>
      <LocalSheet open={seeOpen} title="Co widzi asystent?" onClose={() => setSeeOpen(false)}>
        <Subtitle className="mb-1">Co widzi asystent?</Subtitle>
        <Muted as="p" className="mt-0 mb-3">
          Asystent korzysta tylko z tego, co tu włączysz. Zmiana działa od razu.
        </Muted>
        <List>
          {SEE.map(([k, t, s2]) => (
            <ListRow key={k}>
              <ListRowContent>
                <ListRowTitle>{t}</ListRowTitle>
                <ListRowDescription>{s2}</ListRowDescription>
              </ListRowContent>
              <Toggle on={!!see[k]} label={t} set={(v: boolean) => c.set({ aiSee: { ...see, [k]: v } })} />
            </ListRow>
          ))}
        </List>
        <div className="mt-4 grid gap-2">
          {FAQ.map(([q2, a]) => (
            <details key={q2} className="faq rounded-[18px] bg-surface px-4 py-3 [&_summary]:cursor-pointer">
              <summary className="font-medium text-[15px] list-none flex justify-between items-center gap-3 [&::-webkit-details-marker]:hidden">
                {q2}
                <Icon
                  name="chevron"
                  size={16}
                  className="text-ink-faint [details[open]_&]:rotate-90 motion-safe:transition-transform"
                />
              </summary>
              <p className="text-[14px] text-ink-2 mt-1.5 mb-0">{a}</p>
            </details>
          ))}
        </div>
      </LocalSheet>
      <div className="askbar flex items-center bg-surface [&_input]:flex-1 [&_input]:[border:0] [&_input]:[outline:0] [&_input]:[background:none] [&_input]:min-w-0 [&_input]:text-[15.5px] [&_input::placeholder]:text-ink-faint h-12.5 rounded-[14px] [border:1px_solid_#d9d9d4] [box-shadow:none] p-[0_6px_0_14px] gap-2 [transition:border-color_0.15s] [&:focus-within]:border-ink mt-1.5">
        <input
          id="ask2"
          value={q}
          onInput={e => setQ((e.target as HTMLInputElement).value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && q) {
              ask(q);
              setQ('');
            }
          }}
          placeholder="Napisz lub powiedz"
          aria-label="Napisz pytanie"
        />
        <button
          className="[.askbar_&]:w-9 [.askbar_&]:h-9 [.askbar_&]:rounded-[50%] [.askbar_&]:grid [.askbar_&]:place-items-center [.askbar_&]:text-ink"
          aria-label="Mów"
          onClick={() => ask('Kiedy wygasa dowód taty?')}
        >
          <Icon name="mic" />
        </button>
        <button
          className="[.askbar_&]:w-9 [.askbar_&]:h-9 [.askbar_&]:rounded-[50%] [.askbar_&]:grid [.askbar_&]:place-items-center [.askbar_&]:text-ink [.askbar_&]:bg-ink [.askbar_&&]:text-white [.askbar_&]:w-9 [.askbar_&]:h-9 [.askbar_&&]:rounded-[10px] [.askbar_&]:animate-[fade_0.16s_ease-out]"
          aria-label="Wyślij"
          onClick={() => {
            if (q) {
              ask(q);
              setQ('');
            }
          }}
        >
          <Icon name="send" size={18} />
        </button>
      </div>
    </div>
  );
}
