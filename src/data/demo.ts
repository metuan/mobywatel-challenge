import type { AppState, Ctx, MoveSelection } from '@/types';

export const POINTS = 3;

/** Appointment dates relative to Anna’s demo date, 24 November 2026. */
export const visitSlots = [
  {
    when: '15 grudnia, 10:30',
    place: 'Szpital Dziecięcy, Prokocim',
    distance: '6,1 km',
    day: '15',
    month: 'gru',
    days: 21,
  },
  {
    when: '19 grudnia, 08:00',
    place: 'Poradnia Kardiologiczna, Nowa Huta',
    distance: '9,4 km',
    day: '19',
    month: 'gru',
    days: 25,
  },
  {
    when: '8 stycznia, 12:15',
    place: 'Centrum Medyczne Ujastek',
    distance: '11 km',
    day: '8',
    month: 'sty',
    days: 45,
  },
];
export const bookedVisit = (s: AppState) => visitSlots.find(slot => slot.when === s.visit);

export const offices = [
  ['meld', 'Zameldowanie', 'Właściciel potwierdził adres.'],
  ['gp', 'Lekarz rodzinny', 'Deklaracja aktywna od 1 grudnia'],
  ['vote', 'Miejsce głosowania', 'Zmienione'],
  ['car', 'Dowód rejestracyjny', 'Korekta przyjęta przez Wydział Komunikacji.'],
] as const;
export type Office = (typeof offices)[number][0];
export const allOffices: MoveSelection = { meld: true, gp: true, vote: true, car: true };
export const selected = (selection: MoveSelection) => offices.filter(([key]) => selection[key]);
export function moveProgress(s: AppState) {
  const rows = s.moveSubmitted ? selected(s.moveSubmitted) : [];
  const correction = Boolean(s.moveSubmitted?.car && !s.carCorrected);
  const total = rows.length;
  const completed = total - Number(correction);
  return {
    rows,
    correction,
    total,
    completed,
    label: correction ? 'Uzupełnij dane auta' : 'Wszystkie zgłoszenia przyjęte',
  };
}

export const dadStates = {
  none: 'Brak dostępu do terminów',
  pending: 'Czekasz na odpowiedź taty',
  granted: 'Terminy do 31 grudnia',
  declined: 'Tata odrzucił prośbę',
  revoked: 'Tata cofnął zgodę',
};
export type Decision = Exclude<keyof typeof dadStates, 'none'>;
export const decisions: Record<Decision, string> = {
  pending: 'Anna poprosiła o dostęp do terminów.',
  granted: 'Stanisław udostępnił terminy do 31 grudnia.',
  declined: 'Stanisław odrzucił prośbę.',
  revoked: 'Stanisław cofnął dostęp do terminów.',
};
export const appointment = '19 gru · 11:00 · Wizyta w urzędzie';
export type Disclosure = 'age' | 'city' | 'full';
export type Activity = { kind: 'family'; decision: Decision } | { kind: 'share'; scope: Disclosure };
export function record(c: Ctx, event: Activity) {
  c.set({ activity: [event, ...(c.s.activity ?? [])] });
}
export function dadStatus(s: AppState) {
  return s.activity?.find(e => e.kind === 'family')?.decision ?? 'none';
}
export const receipts: Record<Disclosure, [string, string]> = {
  age: ['Kino Kijów', 'Potwierdzono tylko pełnoletność (18+).'],
  city: ['Muzeum Krakowa', 'Potwierdzono tylko miasto zamieszkania (Kraków).'],
  full: ['Urząd Miasta Krakowa', 'Imię i nazwisko, PESEL, data urodzenia, zdjęcie i data ważności.'],
};
