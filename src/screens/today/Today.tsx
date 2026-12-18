import { List } from '@/components/ui/list';
import { Icon } from '@/ui/icons';
import { GRow, Label, Tile } from '@/ui/primitives';
import { dadStates, dadStatus, moveProgress } from '@/data/demo';
import type { Ctx } from '@/types';
import type { IconName } from '@/ui/icons';

/** Engraved lines are decorative. The card contains no identity numbers, even when enlarged. */
const weave = (
  <svg className="engraving" viewBox="0 0 360 185" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <g stroke="#bfd3fe" strokeWidth=".58" opacity=".23">
      {Array.from({ length: 51 }, (_, i) => (
        <path key={i} d={`M${-170 + i * 5} 220 Q${265 + i * 4} ${-125 + i * 6} 395 ${-30 + i * 3.9}`} />
      ))}
    </g>
    <g stroke="#c7ddff" strokeWidth=".55" opacity=".24">
      {Array.from({ length: 40 }, (_, i) => (
        <ellipse
          key={i}
          cx={310 + Math.sin(i / 9) * 24}
          cy="66"
          rx={30 + i * 2.7}
          ry={43 + i * 2.6}
          transform={`rotate(${i * 3} 310 66)`}
        />
      ))}
    </g>
  </svg>
);

function WalletPass({ go }: Ctx) {
  return (
    <button className="wallet-pass" onClick={() => go('share-min')}>
      {weave}
      <span className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2">
          <i className="flag" />
          mDowód
        </span>
        <span className="text-[13px] text-blue-100">DEMO</span>
      </span>
      <strong>Anna Nowicka</strong>
      <span className="flex items-center gap-2 text-blue-100 font-normal">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M3 3l18 18M10 5q6-2 12 7l-3 4M6 6l-4 6q6 10 15 5M9 10a3 3 0 0 0 4 5" />
        </svg>
        Dane dokumentu ukryte
      </span>
      <span className="mt-auto flex items-center justify-between">
        <span>Wybierz, co pokazać</span>
        <svg
          width="21"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M2 10h15m-6-6 6 6-6 6" />
        </svg>
      </span>
    </button>
  );
}

export function Today(c: Ctx) {
  const { s, go } = c;
  const n = s.mail ? s.mail.filter(x => x.unread).length : s.inboxNew;
  const move = moveProgress(s);
  const rows: [IconName, string, string, string, boolean?][] = [
    s.paid
      ? ['car', 'OC Toyoty', '6 grudnia · za 12 dni', 'car']
      : ['doc', 'Mandat za parkowanie', 'Do jutra · 200 zł', 'car', true],
    [
      'heart',
      'Zosia · kardiolog',
      s.visit || 'Skierowanie · wybierz termin',
      s.visit ? 'visit-4' : 'visit-1',
    ],
    [
      'home',
      'Przeprowadzka',
      move.total ? move.label : 'Wybierz urzędy',
      move.total ? 'move-done' : 'move-1',
    ],
    ['people', 'Tata · Stanisław', dadStates[dadStatus(s)], 'member-tata'],
  ];
  return (
    <div className="wallet">
      <div className="wallet-greeting">
        <div>
          <div className="text-ink-2 text-[14px]">Wtorek, 24 listopada</div>
          <h1>Dzień dobry, Anno</h1>
        </div>
        <button className="avatar-btn" aria-label="AN · Profil i ustawienia" onClick={() => go('profile')}>
          AN
        </button>
      </div>
      <WalletPass {...c} />
      <div className="wallet-quick">
        <button onClick={() => go('share-min')}>
          <span className="age-mark" aria-hidden="true">
            18+
          </span>
          <span>Tylko 18+</span>
        </button>
        <button onClick={() => go('share-city')}>
          <Icon name="pin" size={22} />
          <span>Miasto</span>
        </button>
        <button onClick={() => go('access-log')}>
          <Icon name="shield" size={22} />
          <span>Historia</span>
        </button>
      </div>
      <h2>Sprawy i terminy</h2>
      <div className="wallet-list">
        {rows.map(([ic, title, detail, route, urgent]) => (
          <button key={title} onClick={() => go(route)} data-urgent={urgent}>
            <span className="row-symbol">
              <Icon name={ic} size={19} />
            </span>
            <span className="flex-1">
              <b>{title}</b>
              <small>
                {move.total > 0 && ic === 'home' && (
                  <span>
                    {move.completed}/{move.total} ·{' '}
                  </span>
                )}
                {detail}
              </small>
            </span>
            <Icon name="chevron" size={16} />
          </button>
        ))}
      </div>
      <Label t="Terminy" more="Wszystkie" go={() => go('calendar')} />
      <List>
        <GRow ic="coin" t="800+ na Zosię" s="Wypłata 28 listopada" v="800 zł" onClick={() => go('p800')} />
        <GRow
          ic="folder"
          t="Rejestracja auta"
          s="Odbiór od 2 grudnia"
          v="3 z 4"
          onClick={() => go('case-meld')}
        />
        {!s.paid && <GRow ic="car" t="OC Toyoty" s="6 gru" v="12 dni" onClick={() => go('car')} />}
        <GRow ic="steth" t="Szczepienie Zosi (MMR)" s="31 gru" v="37 dni" onClick={() => go('vacc')} />
        <GRow ic="card" t="Paszport Zosi wygasa" s="4 sty" v="41 dni" onClick={() => go('renew-pass')} />
      </List>
      <Label t="Skróty" />
      <List>
        <GRow ic="inbox" t="Skrzynka" v={String(n)} onClick={() => go('inbox')} />
        <GRow ic="search" t="Szukaj albo zapytaj" onClick={() => go('search')} />
        <GRow ic="mic" t="Zapytaj" onClick={() => go('assistant')} />
        <GRow ic="camera" t="Skanuj" onClick={() => go('letter-1')} />
        <GRow ic="coin" t="Zapłać" onClick={() => go('taxes')} />
      </List>
      <Label t="Ważne momenty" more="Wszystkie" go={() => go('matters')} />
      <div className="mgrid grid grid-cols-2 gap-3">
        <Tile
          t="Przeprowadzka"
          s={move.total ? move.label : '4 urzędy, 1 wniosek'}
          n="move"
          onClick={() => go(move.total ? 'move-done' : 'move-1')}
        />
        <Tile t="Nowe dziecko" s="PESEL, 800+, NFZ" n="baby" onClick={() => go('baby-1')} />
        <Tile t="Mój samochód" s="OC, przegląd, mandaty" n="car" onClick={() => go('car')} />
        <Tile t="Podatki" s="Zwrot 1 284 zł" n="coin" onClick={() => go('taxes')} />
      </div>
      <p className="text-sm text-ink-2 text-center mt-7">Niezależna koncepcja. Dane są fikcyjne.</p>
    </div>
  );
}
