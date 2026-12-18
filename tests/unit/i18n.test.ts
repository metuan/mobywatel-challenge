import { wallet } from '@/i18n/strings/wallet';
import { describe, expect, it } from 'vitest';
import { app } from '@/i18n/strings/app';
import { docs } from '@/i18n/strings/docs';
import { family } from '@/i18n/strings/family';
import { flows } from '@/i18n/strings/flows';
import { safety } from '@/i18n/strings/safety';
import { today } from '@/i18n/strings/today';
import { trust } from '@/i18n/strings/trust';
import { trChildren, tr } from '@/i18n/translate';

const AREAS = { app, today, docs, family, safety, flows, trust, wallet };
const marks = (s: string) => [...s.matchAll(/\{[a-z0-9]+\}|<\d+>/g)].map(m => m[0]).sort();

describe('translations', () => {
  it('every entry has a Ukrainian and an English text', () => {
    for (const [area, dict] of Object.entries(AREAS))
      for (const [pl, [uk, en]] of Object.entries(dict)) {
        expect(uk.trim(), `${area}: ${pl}`).not.toBe('');
        expect(en.trim(), `${area}: ${pl}`).not.toBe('');
      }
  });

  it('keeps every number, slot and element of the Polish text', () => {
    for (const dict of Object.values(AREAS))
      for (const [pl, [uk, en]] of Object.entries(dict)) {
        expect(marks(uk), `uk: ${pl}`).toEqual(marks(pl));
        expect(marks(en), `en: ${pl}`).toEqual(marks(pl));
      }
  });

  it('gives one translation per Polish text across areas', () => {
    const seen = new Map<string, readonly [string, string]>();
    for (const dict of Object.values(AREAS))
      for (const [pl, t] of Object.entries(dict)) {
        if (seen.has(pl)) expect(t, pl).toEqual(seen.get(pl));
        seen.set(pl, t);
      }
  });
});

describe('tr', () => {
  it('leaves Polish alone', () => expect(tr('Dalej', 'pl')).toBe('Dalej'));
  it('translates and keeps surrounding spaces', () => expect(tr(' Dalej ', 'en')).toBe(' Next '));
  it('finds numbers on its own', () => expect(tr('Krok 2 z 5', 'uk')).toBe('Крок 2 з 5'));
  it('fills named slots and translates them too', () =>
    expect(tr('Cofnięto: Pamięć asystenta', 'en')).toBe('Withdrawn: Assistant memory'));
  it('falls back to Polish when there is no entry', () =>
    expect(tr('Zupełnie nowy tekst', 'en')).toBe('Zupełnie nowy tekst'));
  it('lets a translation move an inline element', () => {
    const b = { type: 'b' } as never;
    expect(
      trChildren(
        ['Pana dowód jest ważny do ', b, ', czyli jeszcze 63 dni. Anna może pomóc złożyć wniosek o nowy.'],
        'en',
      ),
    ).toEqual(['Your ID is valid until ', b, ', so 63 more days. Anna can help you apply for a new one.']);
  });
});
