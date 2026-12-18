import { POINTS, receipts, record } from '@/data/demo';
import type { Disclosure } from '@/data/demo';
import { Pill } from '@/components/ui/pill';
import { Segmented } from '@/components/ui/segmented';
import { Field, FieldLabel, FieldValue } from '@/components/ui/field';
import {
  List,
  ListItem,
  ListItemChevron,
  ListItemContent,
  ListItemDescription,
  ListItemTitle,
} from '@/components/ui/list';
import { Card } from '@/components/ui/card';
import { Note } from '@/components/ui/note';
import { Caption, Display, Eyebrow, Lead, Muted, Subtitle, Title } from '@/components/ui/typography';
import { Actions, Button } from '@/components/ui/button';
import { useLayoutEffect, useState } from 'react';
import { reducedMotion } from '@/lib/env';
import { DRAWER } from '@/ui/controls';
import { DocCard, QR, ROSETTE } from '@/ui/documentCard';
import { Icon } from '@/ui/icons';
import type { IconName } from '@/ui/icons';
import { GRow, Label, LeadIcon, Row, Sec } from '@/ui/primitives';
import type { Ctx } from '@/types';
import type { Persona } from '@/types';
import { stashBox, takeBox } from '@/lib/morph';

function DocIdBase(c: Ctx) {
  const [show, setShow] = useState(false);
  const [masked, setMasked] = useState(false);
  return (
    <div>
      <DocCard c={c} masked={masked} onMask={() => setMasked(!masked)} />
      <List className="mt-3">
        <ListItem>
          <ListItemContent>
            <ListItemDescription>PESEL</ListItemDescription>
            <ListItemTitle className="tabular-nums">
              {masked ? '•••••••••••' : show ? '92031412345' : '92031•••••'}
            </ListItemTitle>
          </ListItemContent>
        </ListItem>
      </List>
      <Actions>
        <Button onClick={() => c.go('share-min')}>
          <Icon name="qr" size={18} /> Pokaż do sprawdzenia
        </Button>
        <Button variant="secondary" onClick={() => setShow(!show)}>
          {show ? 'Ukryj PESEL' : 'Pokaż PESEL'}
        </Button>
      </Actions>
      <Note icon="wifi" className="mt-3.5">
        Dokument jest zapisany w telefonie. Otworzysz go także bez internetu i po nieudanej aktualizacji.
      </Note>
    </div>
  );
}

/** What the checking person gets and what stays on the phone, for each disclosure level. */
const DISCLOSE: Record<string, { give: string[]; keep: string[]; note: string }> = {
  age: {
    give: ['Osoba ma ukończone 18 lat'],
    keep: ['Imię i nazwisko', 'PESEL', 'Data urodzenia', 'Zdjęcie', 'Adres'],
    note: 'Wystarczy w sklepie, w kinie i przy wejściu na koncert.',
  },
  city: {
    give: ['Miejsce zamieszkania: Kraków'],
    keep: ['Imię i nazwisko', 'PESEL', 'Ulica i numer domu', 'Zdjęcie'],
    note: 'Wystarczy przy zniżce dla mieszkańców, na przykład w muzeum.',
  },
  full: {
    give: ['Imię i nazwisko', 'PESEL', 'Data urodzenia', 'Zdjęcie', 'Data ważności'],
    keep: ['Adres', 'Dane rodziców'],
    note: 'Użyj tylko w urzędzie, banku lub na poczcie.',
  },
};

export function ShareCity(c: Ctx) {
  return <Share c={c} initial="city" />;
}
export function ShareMin(c: Ctx) {
  return <Share c={c} initial="age" />;
}

function Share({ c, initial }: { c: Ctx; initial: Disclosure }) {
  const [what, setWhat] = useState<Disclosure>(initial);
  const [shared, setShared] = useState(false);
  const d = DISCLOSE[what];
  const [recipient, receipt] = receipts[what];
  return (
    <div>
      <Title>{shared ? 'Dane udostępnione' : 'Pokaż tylko to, co trzeba'}</Title>
      {!shared && (
        <Segmented
          className="mb-4"
          label="Co pokazać"
          value={what}
          onValueChange={v => setWhat(v as Disclosure)}
          options={[
            ['age', 'Tylko 18+'],
            ['city', 'Miasto'],
            ['full', 'Pełne dane'],
          ]}
        />
      )}
      <div className="receiver" key={what + shared} role="status">
        <div className="text-sm text-ink-2">{shared ? 'Odbiorca zobaczył' : 'Tak zobaczy to odbiorca'}</div>
        <b className="text-[17px]">{recipient}</b>
        <div className="receipt-mark" data-preview={!shared || undefined} aria-hidden="true">
          {shared ? (
            <Icon name="check" size={26} />
          ) : what === 'age' ? (
            '18+'
          ) : (
            <Icon name={what === 'city' ? 'pin' : 'card'} size={25} />
          )}
        </div>
        {d.give.map(t => (
          <div key={t} className={what === 'full' ? 'text-base' : 'text-[22px] font-semibold tracking-tight'}>
            {t}
          </div>
        ))}
      </div>
      {shared ? (
        <>
          <div className="received text-[15px] mt-4">{receipt}</div>
          <div className="text-sm text-ink-2 mt-1">Potwierdzenie zapisano w historii.</div>
          <Actions>
            <Button onClick={() => c.go('access-log')}>Zobacz potwierdzenie</Button>
          </Actions>
          <details className="mt-4">
            <summary className="min-h-11 text-center cursor-pointer font-semibold">
              Kod QR do okazania
            </summary>
            <div className="qr" aria-hidden="true">
              {QR()}
            </div>
          </details>
        </>
      ) : (
        <>
          <Card className="mt-3 p-4">
            <b className="flex items-center gap-2">
              <Icon name="lock" size={17} />
              Nie udostępnisz
            </b>
            <div className="mt-1 flex flex-wrap gap-x-1 text-[15px] text-ink-2">
              {d.keep.map((t, i) => (
                <span key={t}>
                  <span>{t}</span>
                  {i < d.keep.length - 1 ? ',' : ''}
                </span>
              ))}
            </div>
          </Card>
          <Actions>
            <Button
              data-share
              onClick={() => {
                record(c, { kind: 'share', scope: what });
                setShared(true);
              }}
            >
              {what === 'age'
                ? 'Potwierdź tylko 18+'
                : what === 'city'
                  ? 'Potwierdź tylko miasto'
                  : 'Udostępnij pełne dane'}
            </Button>
          </Actions>
          <Caption className="mt-2.5">{d.note}</Caption>
        </>
      )}
      <Actions>
        <Button data-eu variant="secondary" onClick={() => c.go('eu')}>
          <Icon name="card" size={18} />
          Za granicą: portfel UE
        </Button>
        <Button variant="secondary" onClick={() => c.go('doc-id')}>
          Otwórz mDowód
        </Button>
      </Actions>
    </div>
  );
}

/* Documents that are no longer valid stay in an archive, out of the way of the wallet. */
export function DocsExpired(c: Ctx) {
  return (
    <div>
      <Title>Dokumenty archiwalne</Title>
      <Lead>Nie są już ważne, ale możesz do nich wrócić. Nie da się ich pokazać do sprawdzenia.</Lead>
      <List>
        <Row
          icon="card"
          t="Dowód osobisty"
          s="Wydany 2011 · stracił ważność 12.05.2021"
          onClick={() => c.toast('Dokument archiwalny')}
        />
        <Row
          icon="card"
          t="Legitymacja studencka"
          s="Uniwersytet Jagielloński · do 2016"
          onClick={() => c.toast('Dokument archiwalny')}
        />
      </List>
    </div>
  );
}

export function RenewPass(c: Ctx) {
  return (
    <div>
      <Eyebrow>Zosia</Eyebrow>
      <Title>Nowy paszport dla Zosi</Title>
      <Lead>
        Wniosek przygotujemy z danych, które już są w rejestrach. Potrzebna jest zgoda obojga rodziców.
      </Lead>
      <List>
        <Field>
          <FieldLabel>Wizyta w urzędzie</FieldLabel>
          <FieldValue>Tylko zdjęcie, dzieci do 12 lat nie oddają odcisków palców</FieldValue>
        </Field>
        <Field>
          <FieldLabel>Opłata</FieldLabel>
          <FieldValue>30 zł</FieldValue>
        </Field>
      </List>
      <Actions>
        <Button onClick={() => c.go('consent2')}>Dalej: zgoda obojga rodziców</Button>
      </Actions>
    </div>
  );
}

/* 11: Dokumenty od wystawcy */
export function Issued(c: Ctx) {
  const [acc, setAcc] = useState(c.s.diploma || false);
  return (
    <div>
      <Title>Dokumenty od wystawcy</Title>
      <Lead>
        Uczelnie, szkoły i urzędy wydają dokumenty prosto do aplikacji. Bez skanów i kopii „za zgodność”.
      </Lead>
      {!acc ? (
        <Card className="p-4">
          <Muted>Nowy dokument · dziś</Muted>
          <Subtitle as="div" className="mt-1 mr-0 mb-0.5 ml-0">
            Dyplom ukończenia studiów
          </Subtitle>
          <Muted>Uniwersytet Jagielloński · Pielęgniarstwo, magister</Muted>
          <Actions row className="mt-3.5">
            <Button variant="secondary" onClick={() => c.toast('Odrzucono')}>
              Odrzuć
            </Button>
            <Button
              onClick={() => {
                setAcc(true);
                c.set({ diploma: true });
              }}
            >
              Dodaj
            </Button>
          </Actions>
        </Card>
      ) : (
        <div className="diploma [background:#fffdf7] rounded-2xl p-4.5 [border:1px_solid_#e9e2cf]">
          <div className="[.diploma_&]:flex [.diploma_&]:justify-between [.diploma_&]:text-[12px] [.diploma_&]:tracking-[0.08em] [.diploma_&]:font-semibold [.diploma_&]:text-[#7a6a40]">
            <span>UNIWERSYTET JAGIELLOŃSKI</span>
            <span className="w-4 h-2.75 rounded-[3px] mr-2 [background:linear-gradient(#fff_50%,_var(--red)_50%)] [box-shadow:0_0_0_0.5px_rgb(11_13_18_/_22%)] inline-block flex-none [.d-rp_&]:w-3.5 [.d-rp_&]:h-2.5 [.d-rp_&]:mr-1.75 [.d-rp_&]:[box-shadow:none]"></span>
          </div>
          <div className="[.diploma_&]:text-[26px] [.diploma_&]:font-bold [.diploma_&]:tracking-[-0.02em] [.diploma_&]:m-[18px_0_4px]">
            Anna Nowicka
          </div>
          <div className="[.diploma_&]:text-ink-2">Magister pielęgniarstwa · 2016</div>
          <div className="[.diploma_&]:flex [.diploma_&]:gap-1.5 [.diploma_&]:items-center [.diploma_&]:text-signal-green [.diploma_&]:text-[13px] [.diploma_&]:font-semibold [.diploma_&]:mt-3.5">
            <Icon name="check" size={14} /> Podpisany przez wystawcę
          </div>
        </div>
      )}
      <Sec t="W portfelu" />
      <List>
        <Row
          icon="card"
          t="Prawo wykonywania zawodu (PWZ)"
          s="Naczelna Izba Pielęgniarek i Położnych"
          onClick={() => {}}
        />
        <Row
          icon="doc"
          t="Świadectwo dojrzałości"
          s="Okręgowa Komisja Egzaminacyjna, 2011"
          onClick={() => {}}
        />
        {acc && <Row icon="doc" t="Dyplom magistra" s="Uniwersytet Jagielloński, 2016" onClick={() => {}} />}
      </List>
      <Actions>
        <Button variant="secondary" onClick={() => c.go('share-min')}>
          Pokaż pracodawcy tylko dyplom
        </Button>
      </Actions>
    </div>
  );
}

/* 2. Wallet: the card you use most sits in front, fully visible, with real content */
function DocsBase(c: Ctx) {
  const cards = [
    ['Karta ratunkowa', 'A Rh+ · penicylina', 'ice', 'other', 'A Rh+'],
    ['Dyplom magistra', 'Uniwersytet Jagielloński', 'issued', 'other', 'Nowy'],
    ['Paszport', 'Zofia Nowicka', 'renew-pass', 'pass', '41 dni'],
    ['Dowód rejestracyjny', 'Toyota Yaris · KR 4F21', 'car', 'car', 'OC 12 dni'],
    ['Prawo jazdy', 'Kat. B · do 2033', 'doc-id', 'drive', `${POINTS} pkt`],
    ['Dowód osobisty', 'Anna Nowicka', 'doc-id', 'id', 'Ważny'],
  ];
  const PEEK = 44,
    FRONT = 196,
    n = cards.length;
  const [sel, setSel] = useState(-1);
  const [menu, setMenu] = useState(false);
  const menuItems: [IconName, string, string, string][] = [
    ['archive', 'Dokumenty archiwalne', '2', 'docs-expired'],
    ['people', 'Udostępnione rodzinie', 'Tomasz', 'consents'],
    ['eye', 'Kto sprawdzał moje dane', '4 w listopadzie', 'access-log'],
    ['shield', 'Przegląd bezpieczeństwa', c.s.lost ? '5 z 5' : '4 z 5', 'checkup'],
  ];
  return (
    <div>
      <div className="relative flex items-center justify-between">
        <Display>Dokumenty</Display>
        <button
          type="button"
          className="docs-more size-10 rounded-full bg-surface grid place-items-center text-ink shadow-[0_0_0_0.5px_var(--hair)] motion-safe:active:scale-[0.97] motion-safe:transition-transform"
          aria-label="Więcej"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="19" cy="12" r="1.8" />
          </svg>
        </button>
        {menu && (
          <>
            <button
              type="button"
              aria-label="Zamknij menu"
              className="fixed inset-0 z-[60] cursor-default"
              onClick={() => setMenu(false)}
            ></button>
            <div
              role="menu"
              className="docs-menu absolute right-0 top-12 z-[61] w-[min(304px,calc(100%-8px))] rounded-[18px] bg-surface/95 [backdrop-filter:blur(20px)] shadow-[0_18px_40px_-12px_rgb(11_13_18/35%),0_0_0_0.5px_var(--hair)] py-1.5 origin-top-right motion-safe:animate-[menu-in_0.2s_var(--ease-out)_both]"
            >
              {menuItems.map(([ic, t, v, r], i) => (
                <button
                  key={t}
                  role="menuitem"
                  type="button"
                  className={
                    'w-full flex items-center gap-3 px-4 py-2.5 text-left text-[15px] active:bg-fill' +
                    (i ? ' [border-top:0.5px_solid_var(--hair)]' : '')
                  }
                  onClick={() => {
                    setMenu(false);
                    c.go(r);
                  }}
                >
                  <Icon name={ic} size={18} />
                  <span className="flex-1">{t}</span>
                  <span className="text-[13px] text-ink-2 whitespace-nowrap">{v}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <div
        className={
          'stack relative [transition:height_0.32s_var(--out)] [&.has-sel]:h-0 w2' +
          (sel >= 0 ? ' has-sel' : '')
        }
        style={sel >= 0 ? undefined : { height: PEEK * (n - 1) + FRONT }}
      >
        {cards.map(([t, s2, r, tone, b], i) => {
          const isSel = sel === i,
            front = sel < 0 ? i === n - 1 : isSel;
          const y = sel < 0 ? i * PEEK : isSel ? 0 : 208 + (i - (i > sel ? 1 : 0)) * 7;
          return (
            <button
              key={t}
              className={
                'scard absolute! left-0 right-0 top-0 justify-start gap-1.5 origin-[50%_0] [transition:transform_0.42s_var(--spring)]! [&:active]:filter-[brightness(1.1)] [.stack:not(.has-sel)_&:hover]:transform-[translateY(var(--y))] [@media(hover:none),_(pointer:coarse)]:[.stack:not(.has-sel)_&:hover]:transform-none [.stack.w2_&]:min-h-49 [.stack.w2:not(.has-sel)_&:not(.front)]:[box-shadow:inset_0_1px_0_rgb(255_255_255_/_14%),_0_-1px_0_rgb(0_0_0_/_25%)] [.stack.w2.has-sel_&:not(.sel)]:[clip-path:inset(0_0_calc(100%-12px)_0_round_18px_18px_0_0)] [.stack.w2.has-sel_&:not(.sel)]:pointer-events-auto [.stack.w2.has-sel_&:not(.sel)_*]:invisible doc tone-' +
                tone +
                (isSel ? ' sel' : '') +
                (front ? ' front' : '')
              }
              style={{
                transform: `translateY(${y}px)${sel >= 0 && !isSel ? ' scale(' + (1 - 0.02 * (n - 1 - (i - (i > sel ? 1 : 0)))) + ')' : ''}`,
                zIndex: isSel ? 50 : i + 1,
                transitionDelay: `${isSel ? 0 : i * 25}ms`,
              }}
              onClick={() => (isSel ? c.go(r) : setSel(i))}
            >
              {ROSETTE}
              <div className="flex justify-between items-center [.eu-eu_&]:pr-24 [.stack.w2_&]:min-h-6">
                <span className="text-[15px] font-semibold tracking-[-0.01em]">{t}</span>
                <span className="h-6 p-[0_10px] rounded-[999px] text-[12px] font-medium inline-flex items-center text-white bg-d-hair [box-shadow:inset_0_0_0_0.5px_rgb(255_255_255_/_14%)] [backdrop-filter:blur(8px)]">
                  {b}
                </span>
              </div>
              {front && (
                <>
                  <div className="mt-4.5">
                    <div className="text-[24px] font-semibold tracking-[-0.02em] text-white leading-[1.15]">
                      {s2}
                    </div>
                    <div className="text-[12.5px] [color:rgb(255_255_255_/_62%)] mt-1 [font-variant-numeric:tabular-nums]">
                      {tone === 'id' ? 'Ważny do 12.05.2031 · nr ABC 123456' : 'Dotknij, żeby otworzyć'}
                    </div>
                  </div>
                  <div className="flex justify-between items-center [.scard_&]:mt-auto">
                    <span className="d-rp inline-flex items-center text-[12px] font-medium text-d-ink">
                      <i className="w-4 h-2.75 rounded-[3px] mr-2 [background:linear-gradient(#fff_50%,_var(--red)_50%)] [box-shadow:0_0_0_0.5px_rgb(11_13_18_/_22%)] inline-block flex-none [.d-rp_&]:w-3.5 [.d-rp_&]:h-2.5 [.d-rp_&]:mr-1.75 [.d-rp_&]:[box-shadow:none]"></i>
                      Rzeczpospolita Polska
                    </span>
                    <span className="h-6 p-[0_10px] rounded-[999px] text-[12px] font-medium inline-flex items-center text-white bg-d-hair [box-shadow:inset_0_0_0_0.5px_rgb(255_255_255_/_14%)] [backdrop-filter:blur(8px)]">
                      {tone === 'id' ? 'Pokaż kod QR' : 'Otwórz'}
                    </span>
                  </div>
                </>
              )}
            </button>
          );
        })}
      </div>
      {sel >= 0 && (
        <>
          <div style={{ height: `${208 + 7 * (n - 2) + 14}px` }}></div>
          <div className="w2-acts flex gap-2 mt-3.5">
            <Pill onClick={() => c.go(cards[sel][2])}>
              {cards[sel][3] === 'id' ? 'Pokaż kod QR' : 'Otwórz'}
            </Pill>
            <Pill
              className="[&.pill]:bg-fill [&.pill]:text-ink [.st-nav_&.pill]:w-11 [.st-nav_&.pill]:p-0"
              onClick={() => setSel(-1)}
            >
              Pokaż wszystkie
            </Pill>
          </div>
        </>
      )}
      <Label t="Pokaż tylko to, co trzeba" />
      <List>
        <GRow ic="eye" t="Pokaż tylko 18+" s="Bez imienia i numeru PESEL" onClick={() => c.go('share-min')} />
        <GRow ic="pin" t="Pokaż tylko miasto" s="Bez dokładnego adresu" onClick={() => c.go('share-city')} />
      </List>
      <List className="mt-3">
        <ListItem as="button" onClick={() => c.go('lost')}>
          <LeadIcon ic="lock" />
          <ListItemContent>
            <ListItemTitle className="text-red!">Zgubiłam portfel</ListItemTitle>
            <ListItemDescription>Zastrzeż wszystkie dokumenty naraz</ListItemDescription>
          </ListItemContent>
          <ListItemChevron size={16} />
        </ListItem>
      </List>
    </div>
  );
}

export function Docs(c: Ctx) {
  const go2 = (r: string, p?: Persona) => {
    stashBox('document', document.querySelector('.phone .scard.sel'));
    c.go(r, p);
  };
  return DocsBase({ ...c, go: go2 });
}

export function DocId(c: Ctx) {
  useLayoutEffect(() => {
    const r = takeBox('document');
    const el = document.querySelector('.phone .scroll .doc');
    if (!r || !el || reducedMotion()) return;
    const t = el.getBoundingClientRect();
    const sx = r.width / t.width,
      sy = r.height / t.height;
    el.animate(
      [
        {
          transform: `translate(${r.left - t.left}px,${r.top - t.top}px) scale(${sx},${sy})`,
          transformOrigin: '0 0',
          borderRadius: '18px',
        },
        { transform: 'none', transformOrigin: '0 0' },
      ],
      { duration: 380, easing: DRAWER },
    );
    const scr = el.closest('.screen');
    scr && scr.getAnimations().forEach(a => a.finish());
  }, []);
  return DocIdBase(c);
}
