import { wallet } from '@/i18n/strings/wallet';
import { app } from '@/i18n/strings/app';
import { docs } from '@/i18n/strings/docs';
import { family } from '@/i18n/strings/family';
import { flows } from '@/i18n/strings/flows';
import { safety } from '@/i18n/strings/safety';
import { today } from '@/i18n/strings/today';
import { trust } from '@/i18n/strings/trust';

/**
 * Every translation of the app's own screens, by area. Each entry is
 * 'Polish text': ['Ukrainian', 'English']. Numbers become {0}, {1}…; named slots like {kto}
 * stand for text that changes; <0>, <1>… stand for inline elements such as <b>.
 * The story, the tour and "Jak to działa" stay Polish and have no entries here.
 */
export type Strings = Record<string, readonly [uk: string, en: string]>;

export const STRINGS: Strings = {
  ...app,
  ...today,
  ...docs,
  ...family,
  ...safety,
  ...flows,
  ...trust,
  ...wallet,
};

/** Text that reads the same in every language: names, brands, codes. */
export const KEEP = new Set([
  'mObywatel',
  'Obywatel',
  'Razem',
  'Polski',
  'Українська',
  'English',
  'AN',
  'TN',
  'ZN',
  'SN',
  'NFZ',
  'ZUS',
  'CEPiK',
  'RCB',
  'IMGW',
  'UM',
  'KBW',
  'WK',
  'PJM',
  'BLIK',
  'gov.pl',
  'zus.pl',
  'pacjent.gov.pl',
  'podatki.gov.pl',
  'isap.sejm.gov.pl',
  'iPhone',
  /* initials on avatars */
  'A',
  'S',
  'T',
  'Z',
  'KR 4F21',
  'A Rh+',
  'ul. Długa 12/4, Kraków',
  'ul. Długa 12/4, 31-147 Kraków',
  /* the tax office letter as photographed: original legalese, kept as the contrast to the plain explanation */
  'Na podstawie art. 155 § 1 Ordynacji podatkowej wzywa się Panią do złożenia wyjaśnień dotyczących korekty zeznania PIT-37 za rok 2025…',
]);
