import { moveProgress } from '@/data/demo';
import { cn } from '@/lib/utils';
import {
  List,
  ListItem,
  ListItemChevron,
  ListItemContent,
  ListItemDescription,
  ListItemTitle,
} from '@/components/ui/list';
import { Note } from '@/components/ui/note';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Actions, Button } from '@/components/ui/button';
import { Display, Eyebrow, Title } from '@/components/ui/typography';
import { useState } from 'react';
import { Search } from '@/screens/search/Search';
import { Icon } from '@/ui/icons';
import { Label, Ring, Tile } from '@/ui/primitives';
import type { Ctx } from '@/types';
import type { IllustrationName } from '@/ui/illustrations';

export function CaseMeld(c: Ctx) {
  const [asked, setAsked] = useState(false);
  const st: [string, string][] = [
    ['Wniosek złożony', '14 listopada'],
    ['Opłata 54,50 zł', 'Zapłacono 14 listopada'],
    ['Dokument w produkcji', 'Od 20 listopada'],
    ['Odbiór', 'Wydział Komunikacji, ul. Wielicka 28a'],
  ];
  const NOW = 2;
  return (
    <div>
      <Eyebrow>Sprawa</Eyebrow>
      <Title>Wymiana dowodu rejestracyjnego</Title>
      <ol className="timeline m-0 mt-2 p-0 list-none">
        {st.map(([t, s2], i) => {
          const done = i < NOW,
            now = i === NOW;
          return (
            <li key={t} className="relative flex gap-3.5 pb-1">
              <span className="relative flex-none w-7 flex justify-center">
                {i < st.length - 1 && (
                  <i
                    className={cn(
                      'absolute top-7 -bottom-1 w-[2px] rounded-full',
                      done ? 'bg-ink' : 'bg-fill-2',
                    )}
                  ></i>
                )}
                <span
                  className={cn(
                    'relative z-1 mt-1 size-6 rounded-full grid place-items-center text-[11px] font-bold',
                    done && 'bg-ink text-white',
                    now && 'bg-surface [box-shadow:inset_0_0_0_2px_var(--signal-blue)] text-signal-blue',
                    !done && !now && 'bg-surface [box-shadow:inset_0_0_0_1.5px_var(--hair-2)] text-ink-3',
                  )}
                >
                  {done ? (
                    <Icon name="check" size={14} />
                  ) : now ? (
                    <i className="size-2 rounded-full bg-signal-blue"></i>
                  ) : (
                    i + 1
                  )}
                </span>
              </span>
              {now ? (
                <Card className="now-step flex-1 mb-3 p-4">
                  <Badge className="text-signal-blue text-[12.5px]">W toku</Badge>
                  <div className="font-semibold text-[17px] mt-1.5 tracking-[-0.01em]">{t}</div>
                  <p className="text-[14.5px] text-ink-2 mt-1 mb-0 leading-snug">
                    Urząd ma czas do <b className="text-ink font-semibold">14 grudnia</b> (30 dni od wniosku).
                    Zwykle dokument jest gotowy wcześniej, około 2 grudnia.
                  </p>
                  <p className="text-[14.5px] text-ink-2 mt-2 mb-0 leading-snug">
                    Jeśli urząd nie zdąży, przygotujemy za Ciebie ponaglenie.
                  </p>
                  {asked ? (
                    <Note icon="check" tone="green" compact className="mt-2">
                      Pytanie wysłane. Odpowiedź przyjdzie do Skrzynki.
                    </Note>
                  ) : (
                    <Actions row className="mt-3">
                      <Button
                        variant="secondary"
                        onClick={() =>
                          c.confirm({
                            t: 'Pytanie do Wydziału Komunikacji',
                            items: [
                              'Sprawa: wymiana dowodu rejestracyjnego, KR 4F21',
                              'Pytanie: kiedy dokument będzie gotowy do odbioru?',
                              'Odpowiedź przyjdzie do Skrzynki',
                            ],
                            ok: 'Wyślij',
                            done: () => setAsked(true),
                          })
                        }
                      >
                        <Icon name="mail" size={18} /> Napisz do urzędu
                      </Button>
                    </Actions>
                  )}
                </Card>
              ) : (
                <div className={cn('flex-1 pt-1 pb-4', !done && 'text-ink-3')}>
                  <div className={cn('font-medium text-[15.5px]', done ? 'text-ink' : 'text-ink-2')}>{t}</div>
                  <div className="text-[13.5px] text-ink-2">{i > NOW ? 'Od 2 grudnia · ' + s2 : s2}</div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <Note icon="bell" className="mt-1">
        Dostaniesz powiadomienie, gdy dokument będzie gotowy. Nie musisz dzwonić do urzędu.
      </Note>
    </div>
  );
}

export function Matters(c: Ctx) {
  const [cat, setCat] = useState('all');
  const cats = [
    ['all', 'Wszystkie'],
    ['dom', 'Dom'],
    ['rodzina', 'Rodzina'],
    ['auto', 'Auto'],
    ['zdrowie', 'Zdrowie'],
    ['pieniadze', 'Pieniądze'],
  ];
  const move = moveProgress(c.s);
  const items: [string, string, string, IllustrationName, string][] = [
    [
      'Przeprowadzka',
      move.total ? move.label : '4 urzędy, ok. 10 minut',
      move.total ? 'move-done' : 'move-1',
      'move',
      'dom',
    ],
    ['Nowe dziecko', 'Akt, PESEL, 800+, NFZ', 'baby-1', 'baby', 'rodzina'],
    ['Wizyta u specjalisty', 'e-Skierowanie i terminy', 'visit-1', 'doctor', 'zdrowie'],
    ['Sprzedaż auta', 'Zgłoszenie i OC', 'car-sell', 'car', 'auto'],
    ['Podatki', 'Twój e-PIT, opłaty', 'taxes', 'coin', 'pieniadze'],
    ['Pismo z urzędu', 'Zrób zdjęcie, wyjaśnimy', 'letter-1', 'letter', 'dom'],
  ];
  const shown = items.filter(x => cat === 'all' || x[4] === cat);
  type Progress = [string, number, string, string, number?];
  const prog: Progress[] = [
    ['Dowód rejestracyjny', 3, 'case-meld', 'Odbiór od 2 grudnia'],
    ...(move.total
      ? [['Przeprowadzka', move.completed, 'move-done', move.label, move.total] as Progress]
      : []),
    ...(c.s.babyDone ? [['Nowe dziecko', 3, 'baby-done', '800+ w drodze'] as Progress] : []),
  ];
  return (
    <div>
      <Display>Sprawy</Display>
      <Search c={c} ph="Czego potrzebujesz?" />
      <div className="chips flex gap-2 overflow-x-auto m-[12px_-20px_0] p-[0_20px] scrollbar-none [&::-webkit-scrollbar]:hidden [&_button]:flex-none [&_button]:rounded-[999px] [&_button]:bg-fill [&_button]:text-ink [&_button]:text-[14px] [&_button]:font-medium [&_button]:h-9 [&_button]:p-[0_16px] [&_button[aria-pressed='true']]:bg-ink [&_button[aria-pressed='true']]:text-white [&&_button:not([aria-pressed='true'])]:bg-white [&_button:not([aria-pressed='true'])]:[box-shadow:inset_0_0_0_0.5px_var(--hair)]">
        {cats.map(([k, t]) => (
          <button key={k} aria-pressed={cat === k} onClick={() => setCat(k)}>
            {t}
          </button>
        ))}
      </div>
      <Label t="Moje sprawy" />
      <List>
        {prog.map(([t, n, r, s2, total = 4]) => (
          <ListItem key={t} as="button" onClick={() => c.go(r)}>
            <Ring v={n} max={total} size={40}>
              <b className="text-[11px]!">
                {n}/{total}
              </b>
            </Ring>
            <ListItemContent>
              <ListItemTitle>{t}</ListItemTitle>
              <ListItemDescription>{s2}</ListItemDescription>
            </ListItemContent>
            <ListItemChevron size={16} />
          </ListItem>
        ))}
      </List>
      <Label t="Załatwisz w całości w aplikacji" />
      <div className="mgrid [&_.moment]:h-42.5 [&_.moment]:flex-none grid grid-cols-[1fr_1fr] gap-3">
        {shown.map(([t, s2, r, n]) => (
          <Tile key={t} t={t} s={s2} n={n} onClick={() => c.go(r)} />
        ))}
      </div>
    </div>
  );
}
