import type { CSSProperties } from 'react';
import { Button } from '@/components/ui/button';
import { getLang } from '@/i18n/lang';
import { tr } from '@/i18n/translate';
import { norm, reducedMotion } from '@/lib/env';
import { Icon } from '@/ui/icons';
import type { Ctx } from '@/types';

/* "Jak to zrobić?": search answers how-to questions in plain steps, then "Pokaż mi" points at the real button */
/** A "Jak to zrobić?" answer: matched by `k`, shown as steps, and able to point at the right button. */
export interface HowTo {
  k: RegExp;
  q: string;
  r: string;
  find?: string;
  sel?: string;
  s: string[];
}

export const HOWTO: HowTo[] = [
  {
    k: /wiek(?!sz)|18|pelnolet|alkohol|piwo|dorosl/,
    q: 'Jak pokazać, że mam 18 lat?',
    r: 'docs',
    find: 'Pokaż tylko 18+',
    s: ['Otwórz Dokumenty.', 'Dotknij „Pokaż tylko 18+”.', 'Sprawdź widok odbiorcy i potwierdź tylko 18+.'],
  },
  {
    k: /sprzeda|sprzedac|kupuj|zbyc/,
    q: 'Jak zgłosić sprzedaż auta?',
    r: 'car',
    find: 'Sprzedaję ten samochód',
    s: [
      'Otwórz Mój samochód.',
      'Dotknij „Sprzedaję ten samochód”.',
      'Wpisz dane kupującego. Zgłoszenie i OC załatwimy za Ciebie.',
    ],
  },
  {
    k: /zgubi|ukrad|zastrz|portfel|kradziez/,
    q: 'Co zrobić, gdy zgubię dowód?',
    r: 'docs',
    find: 'Zgubiłam portfel',
    s: [
      'Otwórz Dokumenty.',
      'Dotknij „Zgubiłam portfel”.',
      'Przytrzymaj przycisk. Wszystkie dokumenty zastrzeżesz naraz.',
    ],
  },
  {
    k: /kto.*(sprawdz|ogladal|widzial)|dostep do moich|moje dane/,
    q: 'Jak sprawdzić, kto oglądał moje dane?',
    r: 'profile',
    find: 'Kto sprawdzał moje dane',
    s: [
      'Otwórz swój profil (AN w prawym górnym rogu).',
      'Dotknij „Kto sprawdzał moje dane”.',
      'Zobaczysz, kto, kiedy i po co sprawdzał Twoje dane.',
    ],
  },
  {
    k: /dzwoni|podszyw|oszust|telefon z urzedu/,
    q: 'Jak sprawdzić, czy dzwoni prawdziwy urząd?',
    r: 'safety',
    find: 'Kto do mnie dzwoni?',
    s: [
      'Otwórz Ochronę.',
      'Dotknij „Kto do mnie dzwoni?”.',
      'Sprawdzimy numer. Gdy to oszust, zobaczysz ostrzeżenie.',
    ],
  },
  {
    k: /schron|alarm|syren|ewakuac/,
    q: 'Gdzie jest najbliższy schron?',
    r: 'safety',
    find: 'Najbliższy schron',
    s: ['Otwórz Ochronę.', 'Dotknij „Najbliższy schron”.', 'Trasa działa też bez internetu.'],
  },
  {
    k: /tekst|liter|czcion|wieksz|powiek|slabo widz|maly druk/,
    q: 'Jak powiększyć tekst?',
    r: 'profile',
    sel: '.fs8',
    s: [
      'Otwórz swój profil.',
      'Przesuń suwak „A A” w prawo.',
      'Tekst w całej aplikacji od razu się powiększy.',
    ],
  },
  {
    k: /\boc\b|ubezpiecz|polis/,
    q: 'Jak przedłużyć OC?',
    r: 'car',
    find: 'Porównaj oferty i przedłuż',
    s: ['Otwórz Mój samochód.', 'Wybierz polisę OC, aby porównać oferty.'],
  },
  {
    k: /800|swiadczen|zasilek/,
    q: 'Kiedy przyjdzie 800+?',
    r: 'today',
    find: '800+ na Zosię',
    s: ['Na ekranie Dziś dotknij „800+ na Zosię”.', 'Zobaczysz datę wypłaty i historię przelewów.'],
  },
];

export const howFor = (q: string) => {
  const n = norm(q.trim());
  const lang = getLang();
  return n.length > 2
    ? HOWTO.find(h => h.k.test(n) || norm(h.q).includes(n) || norm(tr(h.q, lang)).includes(n))
    : null;
};

function guideTip(el: HTMLElement) {
  if (!el.isConnected) return;
  document.querySelectorAll('.guide8').forEach(e => e.classList.remove('guide8'));
  el.classList.add('guide8');
  el.focus({ preventScroll: true });
  el.addEventListener('blur', () => el.classList.remove('guide8'), { once: true });
}

/** Go to the screen for a how-to answer and point at the button it talks about. */
export function showMe(c: Ctx, h: HowTo) {
  c.go(h.r);
  let n = 0;
  const look = () => {
    const ph = document.querySelector('.phone .scroll');
    let el: HTMLElement | null | undefined = null;
    if (ph)
      el = h.sel
        ? ph.querySelector<HTMLElement>(h.sel)
        : [...ph.querySelectorAll<HTMLElement>('button, a, [role=button]')].find(b =>
            b.innerText.replace(/\s+/g, ' ').includes(tr(h.find || '', getLang())),
          );
    if (el) {
      el.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
      const found = el;
      setTimeout(() => guideTip(found), reducedMotion() ? 0 : 380);
    } else if (n++ < 12) setTimeout(look, 150);
  };
  setTimeout(look, 360);
}

export function HowCard({ c, h }: { c: Ctx; h: HowTo }) {
  return (
    <div
      className="mt-2.5 bg-surface rounded-[20px] p-[16px_16px_14px] [box-shadow:var(--e-float)] animate-[fadeUp_0.2s_var(--out)]"
      key={h.q}
    >
      <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#5b5cf0]">
        <Icon name="sparkle" size={14} />
        <span>Jak to zrobić</span>
      </div>
      <div className="text-[17px] font-bold tracking-[-0.015em] m-[6px_0_10px]">{h.q}</div>
      <ol className="[list-style:none] m-0 p-0 grid gap-2.25 [&_li]:flex [&_li]:gap-2.5 [&_li]:items-start [&_li]:text-[14.5px] [&_li]:leading-[1.4] [&_li]:text-(--ink2) [&_li_i]:flex-none [&_li_i]:w-5.5 [&_li_i]:h-5.5 [&_li_i]:rounded-[50%] [&_li_i]:grid [&_li_i]:place-items-center [&_li_i]:not-italic [&_li_i]:text-[12px] [&_li_i]:font-bold [&_li_i]:bg-fill [&_li_i]:text-ink motion-safe:[&_li]:animate-[fadeUp_0.22s_var(--out)_both] motion-safe:[&_li]:[animation-delay:calc(var(--i)*50ms+60ms)]">
        {h.s.map((t, i) => (
          <li key={i} style={{ '--i': i } as CSSProperties}>
            <i>{i + 1}</i>
            <span>{t}</span>
          </li>
        ))}
      </ol>
      <Button className="mt-3.5" onClick={() => showMe(c, h)}>
        Pokaż mi, gdzie to jest
      </Button>
    </div>
  );
}
