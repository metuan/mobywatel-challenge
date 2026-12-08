import { List, ListRow, ListRowContent, ListRowDescription, ListRowTitle } from '@/components/ui/list';
import { Eyebrow, Lead, Muted, Title } from '@/components/ui/typography';
import { Actions, Button } from '@/components/ui/button';
import { useState } from 'react';
import { QR } from '@/ui/documentCard';
import { Toggle } from '@/ui/primitives';
import type { Ctx } from '@/types';

const ROLE: Record<string, { name: string; perm: Record<string, boolean>; lead: string; lock?: string[] }> = {
  adult: {
    name: 'Dorosły',
    perm: { dates: true, letters: true, prepare: true, health: false },
    lead: 'Możesz to zmienić lub cofnąć w każdej chwili. Każde użycie zobaczysz w historii dostępu.',
  },
  teen: {
    name: 'Nastolatek 13–17 lat',
    perm: { dates: true, letters: true, prepare: true, health: false },
    lead: 'Jako rodzic widzisz terminy i dokumenty. Dane o zdrowiu nastolatek udostępnia sam.',
    lock: ['health'],
  },
  senior: {
    name: 'Rodzic lub senior',
    perm: { dates: true, letters: true, prepare: true, health: true },
    lead: 'To jest pełnomocnictwo. Osoba, którą dodajesz, podpisze je swoim mDowodem i może je cofnąć.',
  },
};

export function Invite(c: Ctx) {
  const role = c.s.inviteRole || 'adult';
  const R0 = ROLE[role] || ROLE.adult;
  const [perm, setPerm] = useState<Record<string, boolean>>(R0.perm);
  const [step, setStep] = useState(0);
  if (role === 'child')
    return (
      <div>
        <Eyebrow>Dziecko do 13 lat</Eyebrow>
        <Title>Dodamy dziecko z rejestru</Title>
        <Lead>
          Nie potrzeba kodu ani zaproszenia. Sprawdzimy w rejestrze PESEL, że jesteś rodzicem lub opiekunem
          prawnym.
        </Lead>
        <List>
          <ListRow>
            <ListRowContent>
              <ListRowTitle>Zosia Nowicka, 6 lat</ListRowTitle>
              <ListRowDescription>Już na liście bliskich</ListRowDescription>
            </ListRowContent>
          </ListRow>
          {c.s.babyDone && (
            <ListRow>
              <ListRowContent>
                <ListRowTitle>Julia Nowicka, 9 dni</ListRowTitle>
                <ListRowDescription>Już na liście bliskich</ListRowDescription>
              </ListRowContent>
            </ListRow>
          )}
        </List>
        <Muted as="p" className="mt-3">
          Gdy dziecko skończy 13 lat, zapytamy je, co chce Ci dalej pokazywać.
        </Muted>
        <Actions>
          <Button
            onClick={() => {
              c.toast('Sprawdzono rejestr. Nie ma innych dzieci do dodania.');
              c.go('family');
            }}
          >
            Sprawdź w rejestrze
          </Button>
        </Actions>
      </div>
    );
  if (step === 1)
    return (
      <div>
        <Eyebrow>Krok 2 z 2</Eyebrow>
        <Title>Pokaż ten kod osobie, którą zapraszasz</Title>
        <div className="qr">{QR()}</div>
        <Muted as="p" className="text-center">
          Kod działa 10 minut. Zapraszana osoba potwierdza go swoim mDowodem.
        </Muted>
        <Actions>
          <Button
            onClick={() => {
              c.toast('Zaproszenie wysłane. Czekamy na potwierdzenie.');
              c.go('family');
            }}
          >
            Gotowe
          </Button>
        </Actions>
      </div>
    );
  const rows = [
    ['dates', 'Widzi terminy', 'Dowody, paszporty, OC, wizyty'],
    ['letters', 'Czyta pisma', 'Decyzje i wezwania z urzędów'],
    ['prepare', 'Przygotowuje wnioski', 'Wysyłasz je dopiero Ty'],
    ['health', 'Widzi dane o zdrowiu', 'Recepty, skierowania, wyniki'],
  ];
  return (
    <div>
      <Eyebrow>{R0.name} · krok 1 z 2</Eyebrow>
      <Title>{role === 'adult' ? 'Co ta osoba może?' : 'Co możesz Ty?'}</Title>
      <Lead>{R0.lead}</Lead>
      <List>
        {rows.map(([k, t, s]) => {
          const locked = R0.lock?.includes(k);
          return (
            <ListRow key={k}>
              <ListRowContent>
                <ListRowTitle>{t}</ListRowTitle>
                <ListRowDescription>{locked ? 'Decyduje nastolatek' : s}</ListRowDescription>
              </ListRowContent>
              {!locked && (
                <Toggle on={perm[k]} label={t} set={(v: boolean) => setPerm({ ...perm, [k]: v })} />
              )}
            </ListRow>
          );
        })}
      </List>
      <Actions>
        <Button onClick={() => setStep(1)}>Utwórz zaproszenie</Button>
      </Actions>
    </div>
  );
}
