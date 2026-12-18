import { Field, FieldLabel, FieldSource, FieldValue } from '@/components/ui/field';
import { List, ListRow, ListRowContent, ListRowDescription, ListRowTitle } from '@/components/ui/list';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Note } from '@/components/ui/note';
import { Eyebrow, Lead, Muted, Title } from '@/components/ui/typography';
import { Actions, Button } from '@/components/ui/button';
import { allOffices, selected, moveProgress } from '@/data/demo';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/ui/icons';
import { Hero } from '@/ui/illustrations';
import { Progress, Src } from '@/ui/primitives';
import type { Ctx } from '@/types';

export function Move1(c: Ctx) {
  return (
    <div>
      <Eyebrow>Przeprowadzka · krok 1 z 4</Eyebrow>
      <Progress n={1} of={4} />
      <Hero n="move" />
      <Title>Dokąd się przeprowadzasz?</Title>
      <List>
        <Field>
          <FieldLabel>Nowy adres</FieldLabel>
          <FieldValue>ul. Długa 12/4, 31-147 Kraków</FieldValue>
          <FieldSource>
            <Icon name="check" size={12} /> Z umowy najmu, którą dodałaś 20 listopada
          </FieldSource>
        </Field>
        <Field>
          <FieldLabel>Od kiedy</FieldLabel>
          <FieldValue>1 grudnia 2026</FieldValue>
        </Field>
        <Field>
          <FieldLabel>Kto się przeprowadza</FieldLabel>
          <FieldValue>Ty, Tomasz, Zosia</FieldValue>
        </Field>
      </List>
      <Actions>
        <Button onClick={() => c.go('move-2')}>Dalej</Button>
      </Actions>
    </div>
  );
}

export function Move2(c: Ctx) {
  const on = c.s.moveSel ?? allOffices;
  const items = [
    ['meld', 'Urząd Miasta Krakowa', 'Zameldowanie na pobyt stały, 3 osoby', 'UM', '#3b5bab'],
    ['gp', 'Narodowy Fundusz Zdrowia', 'Lekarz rodzinny: Przychodnia Długa, 300 m', 'NFZ', '#1c7a4c'],
    ['vote', 'Krajowe Biuro Wyborcze', 'Miejsce głosowania: obwód nr 87', 'KBW', '#8a5a14'],
    ['car', 'Wydział Komunikacji', 'Adres w dowodzie rejestracyjnym, do 30 dni', 'WK', '#6b3fa0'],
  ] as const;
  const n = selected(on).length;
  return (
    <div>
      <Eyebrow>Przeprowadzka · krok 2 z 4</Eyebrow>
      <Progress n={2} of={4} />
      <Title>Wybierz urzędy</Title>
      <Lead>Zgłoszenia otrzymają tylko wybrane urzędy.</Lead>
      <Card className="py-1.5 px-0">
        <div className="flex justify-between items-center pt-3 pr-4.5 pb-1.5 pl-4.5">
          <Muted as="span">ul. Długa 12/4, Kraków</Muted>
          <Muted as="span">{n} z 4</Muted>
        </div>
        {items.map(([k, t, sub, ini]) => (
          <ListRow
            key={k}
            as="button"
            role="checkbox"
            aria-checked={on[k]}
            onClick={() => c.set({ moveSel: { ...on, [k]: !on[k] } })}
          >
            <span className="org grid place-items-center flex-none font-semibold tracking-[0.02em] [box-shadow:none] w-9 h-9 text-[10.5px] bg-fill! text-ink! rounded-[50%]!">
              {ini}
            </span>
            <ListRowContent>
              <ListRowTitle>{t}</ListRowTitle>
              <ListRowDescription>{sub}</ListRowDescription>
            </ListRowContent>
            <span className="check" aria-hidden="true" aria-checked={on[k]}>
              {on[k] ? <Icon name="check" size={15} /> : ''}
            </span>
          </ListRow>
        ))}
      </Card>
      <Note icon="sparkle" className="mt-3">
        Asystent może się mylić. W następnym kroku zobaczysz każde pole i jego źródło.
      </Note>
      <Actions>
        <Button
          disabled={!n}
          onClick={() => {
            c.go('move-3');
          }}
        >
          Pokaż podgląd
        </Button>
      </Actions>
    </div>
  );
}

export function Move3(c: Ctx) {
  const sel = c.s.moveSel ?? allOffices;
  const n = selected(sel).length;
  return (
    <div>
      <Eyebrow>Przeprowadzka · krok 3 z 4</Eyebrow>
      <Progress n={3} of={4} />
      <Title>Sprawdź przed wysłaniem</Title>
      {sel.meld && (
        <>
          <div className="flex justify-between items-baseline [&_h3]:m-0 [&_button]:underline-offset-[3px] [&_button]:[text-decoration:none] [&_h3]:font-sans [&_h3]:text-[14px] [&_h3]:font-medium [&_h3]:text-ink-2 [&_h3]:tracking-[-0.006em] m-[32px_4px_8px] [&_button]:text-ink [&_button]:text-[14px] [&_button]:font-medium">
            <h3>Zameldowanie</h3>
          </div>
          <List>
            <Field>
              <FieldLabel>Osoby</FieldLabel>
              <FieldValue>Anna, Tomasz i Zofia Nowiccy</FieldValue>
              <Src t="rejestr PESEL" />
            </Field>
            <Field>
              <FieldLabel>Adres</FieldLabel>
              <FieldValue>ul. Długa 12/4, 31-147 Kraków</FieldValue>
              <Src t="umowa najmu z 20.11" />
            </Field>
            <Field>
              <FieldLabel>Zgoda właściciela</FieldLabel>
              <FieldValue>Jan Kowalczyk · potwierdzi w swojej aplikacji</FieldValue>
            </Field>
          </List>
        </>
      )}
      {sel.gp && (
        <>
          <div className="flex justify-between items-baseline [&_h3]:m-0 [&_button]:underline-offset-[3px] [&_button]:[text-decoration:none] [&_h3]:font-sans [&_h3]:text-[14px] [&_h3]:font-medium [&_h3]:text-ink-2 [&_h3]:tracking-[-0.006em] m-[32px_4px_8px] [&_button]:text-ink [&_button]:text-[14px] [&_button]:font-medium">
            <h3>Lekarz rodzinny</h3>
          </div>
          <List>
            <Field>
              <FieldLabel>Nowa przychodnia</FieldLabel>
              <FieldValue>Przychodnia Długa, ul. Długa 40</FieldValue>
              <Src t="NFZ, wyszukiwarka placówek" />
            </Field>
          </List>
        </>
      )}
      {sel.vote && (
        <>
          <div className="flex justify-between items-baseline [&_h3]:m-0 [&_button]:underline-offset-[3px] [&_button]:[text-decoration:none] [&_h3]:font-sans [&_h3]:text-[14px] [&_h3]:font-medium [&_h3]:text-ink-2 [&_h3]:tracking-[-0.006em] m-[32px_4px_8px] [&_button]:text-ink [&_button]:text-[14px] [&_button]:font-medium">
            <h3>Wybory</h3>
          </div>
          <List>
            <Field>
              <FieldLabel>Nowy lokal wyborczy</FieldLabel>
              <FieldValue>Lokal nr 87, Szkoła Podstawowa nr 9</FieldValue>
              <Src t="Krajowe Biuro Wyborcze" />
            </Field>
          </List>
        </>
      )}
      {sel.car && (
        <>
          <div className="flex justify-between items-baseline [&_h3]:m-0 [&_button]:underline-offset-[3px] [&_button]:[text-decoration:none] [&_h3]:font-sans [&_h3]:text-[14px] [&_h3]:font-medium [&_h3]:text-ink-2 [&_h3]:tracking-[-0.006em] m-[32px_4px_8px] [&_button]:text-ink [&_button]:text-[14px] [&_button]:font-medium">
            <h3>Samochód</h3>
          </div>
          <List>
            <Field>
              <FieldLabel>Pojazd</FieldLabel>
              <FieldValue>Toyota Yaris, KR 4F21</FieldValue>
              <Src t="CEPiK" />
            </Field>
          </List>
        </>
      )}
      <Actions>
        <Button
          disabled={!n}
          onClick={() =>
            c.confirm({
              t: `Wysłać ${n} ${n === 1 ? 'wniosek' : 'wnioski'}?`,
              items: selected(sel).map(([, name]) => name),
              ok: 'Potwierdź i wyślij',
              done: () => {
                c.set({ moveSubmitted: sel, carCorrected: false });
                c.go('move-done');
              },
            })
          }
        >
          Potwierdź
        </Button>
        <Button variant="secondary" onClick={() => c.go('move-2')}>
          Wróć i zmień
        </Button>
      </Actions>
    </div>
  );
}

export function MoveDone(c: Ctx) {
  const { rows, correction, total, completed } = moveProgress(c.s);
  const [editing, setEditing] = useState(false);
  const [checked, setChecked] = useState(false);
  const flatRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editing && correction) {
      flatRef.current?.focus({ preventScroll: true });
      flatRef.current?.closest('[data-slot=card]')?.scrollIntoView({ block: 'nearest' });
    }
  }, [editing, correction]);
  if (!total)
    return (
      <div>
        <Title>Przeprowadzka</Title>
        <Lead>Nie wysłano jeszcze żadnego zgłoszenia.</Lead>
        <Actions>
          <Button onClick={() => c.go('move-1')}>Rozpocznij</Button>
        </Actions>
      </div>
    );
  return (
    <div>
      <Eyebrow>Przeprowadzka · krok 4 z 4</Eyebrow>
      <Progress n={4} of={4} />
      <div
        key={completed}
        className={correction ? 'receipt-mark bg-amber-100 text-amber-900' : 'receipt-mark'}
      >
        <Icon name={correction ? 'info' : 'check'} size={26} />
      </div>
      <Title aria-live="polite">
        {correction ? 'Wysłano. Uzupełnij dane auta.' : 'Wszystkie zgłoszenia przyjęte'}
      </Title>
      <Lead>
        Przyjęte zgłoszenia · {completed} z {total}
      </Lead>
      <List>
        {rows.map(([key, name, detail]) => {
          const problem = key === 'car' && correction;
          return (
            <ListRow key={key}>
              <ListRowContent>
                <ListRowTitle>{name}</ListRowTitle>
                <ListRowDescription>
                  {problem ? 'Wydział Komunikacji prosi o numer lokalu.' : detail}
                </ListRowDescription>
              </ListRowContent>
              <Badge className={problem ? 'text-amber-900 bg-amber-100 px-2.5 py-1' : 'text-green'}>
                {problem ? 'Do poprawy' : 'Przyjęte'}
              </Badge>
            </ListRow>
          );
        })}
      </List>
      {correction &&
        (editing ? (
          <Card className="mt-4 p-5">
            <h3 className="mt-0">Korekta dla Wydziału Komunikacji</h3>
            <p>Toyota Yaris · KR 4F21</p>
            {total > 1 && <p className="text-sm text-ink-2">Pozostałe zgłoszenia pozostaną bez zmian.</p>}
            <label className="flex items-center gap-3 text-base">
              <input
                ref={flatRef}
                type="checkbox"
                className="size-6 shrink-0 accent-signal-blue"
                checked={checked}
                onChange={e => setChecked(e.currentTarget.checked)}
              />
              <span>Użyj numeru lokalu z umowy najmu (Długa 12/4, Kraków).</span>
            </label>
            <Actions>
              <Button
                disabled={!checked}
                onClick={() =>
                  c.confirm({
                    t: 'Wysłać tylko korektę?',
                    items: ['Wydział Komunikacji', 'Toyota Yaris, KR 4F21', 'ul. Długa 12/4, 31-147 Kraków'],
                    ok: 'Wyślij korektę',
                    done: () => c.set({ carCorrected: true }),
                  })
                }
              >
                Sprawdź korektę
              </Button>
            </Actions>
          </Card>
        ) : (
          <Actions>
            <Button onClick={() => setEditing(true)}>Uzupełnij dane auta</Button>
          </Actions>
        ))}
      <Actions>
        <Button variant={correction ? 'secondary' : 'default'} onClick={() => c.go('today')}>
          Wróć do ekranu Dziś
        </Button>
      </Actions>
    </div>
  );
}
