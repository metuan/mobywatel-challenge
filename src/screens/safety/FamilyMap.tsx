import { Chip } from '@/components/ui/pill';
import {
  List,
  ListRow,
  ListRowAvatar,
  ListRowContent,
  ListRowDescription,
  ListRowTitle,
} from '@/components/ui/list';
import { Badge } from '@/components/ui/badge';
import { Note } from '@/components/ui/note';
import { Title } from '@/components/ui/typography';
import { Icon } from '@/ui/icons';
import type { Ctx } from '@/types';

/** Avatar, name, where, last signal, battery %, signal is old, status badge (none: offer a call). */
const PEOPLE: [string, string, string, string, number, boolean, string][] = [
  ['AN', 'Ty', 'Schron, Dekerta 24 · od 15:49', 'teraz', 82, false, 'Bezpieczna'],
  [
    'ZN',
    'Zosia',
    'Z przedszkolem w schronie · 1,9 km od Ciebie',
    '1 min temu (zegarek)',
    64,
    false,
    'Bezpieczna',
  ],
  ['TN', 'Tomasz', 'Katowice · poza strefą alarmu', '3 min temu', 47, false, 'Bezpieczny'],
  ['SN', 'Tata', 'Sandomierz · poza strefą alarmu · nie odpowiada', 'ostatni sygnał 15:31', 12, true, ''],
];

const Battery = ({ pct }: { pct: number }) => (
  <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true" className="flex-none">
    <rect x="0.5" y="0.5" width="14.5" height="9" rx="2.2" fill="none" stroke="currentColor" opacity=".5" />
    <rect x="15.8" y="3.2" width="1.6" height="3.6" rx=".6" fill="currentColor" opacity=".5" />
    <rect x="2" y="2" width={Math.max(1.5, (11.5 * pct) / 100)} height="6" rx="1.2" fill="currentColor" />
  </svg>
);

export function FamilyMap(c: Ctx) {
  return (
    <div>
      <Badge className="mt-2">Alert RCB trwa · Kraków</Badge>
      <Title>Gdzie jest rodzina</Title>
      <div className="overflow-hidden [border:0] rounded-[22px]! [box-shadow:none]! bg-white relative">
        <svg viewBox="0 0 350 260" width="100%" role="img" aria-label="Mapa: położenie rodziny">
          <rect width="350" height="260" fill="#eef0ea" />
          <path
            d="M-10 180C60 150 120 200 190 170S300 120 360 140"
            stroke="#cfe0f5"
            strokeWidth="22"
            fill="none"
          />
          <g stroke="#fff" strokeWidth="9" fill="none">
            <path d="M0 70H350M0 230H350M80 0V260M220 0V260M300 0V260" />
            <path d="M0 20 350 120" strokeWidth="6" />
          </g>
          <g fill="#e2e4dc">
            <rect x="96" y="84" width="108" height="56" rx="6" />
            <rect x="236" y="10" width="50" height="50" rx="6" />
            <rect x="10" y="88" width="56" height="60" rx="6" />
          </g>
          <circle
            cx="150"
            cy="110"
            r="34"
            fill="rgba(212,42,62,.08)"
            stroke="rgba(212,42,62,.35)"
            strokeDasharray="3 4"
          />
          <g
            className="motion-safe:animate-[pin-in_0.5s_var(--ease-spring)_both]"
            transform="translate(150 110)"
          >
            <circle r="15" fill="#22408f" stroke="#fff" strokeWidth="3" />
            <text y="4" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" fontFamily="Inter">
              AN
            </text>
          </g>
          <g
            className="motion-safe:animate-[pin-in_0.5s_var(--ease-spring)_both] [animation-delay:.12s]"
            transform="translate(262 205)"
          >
            <circle r="15" fill="#b0533f" stroke="#fff" strokeWidth="3" />
            <text y="4" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" fontFamily="Inter">
              ZN
            </text>
          </g>
          <text
            x="150"
            y="142"
            textAnchor="middle"
            fontSize="10.5"
            fill="#1b2333"
            fontFamily="Inter"
            fontWeight="600"
          >
            Schron, Dekerta 24
          </text>
          <text
            x="262"
            y="237"
            textAnchor="middle"
            fontSize="10.5"
            fill="#1b2333"
            fontFamily="Inter"
            fontWeight="600"
          >
            Przedszkole nr 12
          </text>
          <g transform="translate(18 26)">
            <rect width="122" height="26" rx="13" fill="#fff" stroke="#e6e6ea" />
            <text x="12" y="17" fontSize="11" fill="#1b2333" fontFamily="Inter">
              ← Tomasz · Katowice
            </text>
          </g>
          <g transform="translate(206 26)">
            <rect width="128" height="26" rx="13" fill="#fff" stroke="#e6e6ea" />
            <text x="12" y="17" fontSize="11" fill="#1b2333" fontFamily="Inter">
              Tata · Sandomierz →
            </text>
          </g>
        </svg>
      </div>
      <List className="mt-3">
        {PEOPLE.map(([av, n, where, fresh, bat, stale, ok]) => (
          <ListRow key={n} className="items-start">
            <ListRowAvatar>{av}</ListRowAvatar>
            <ListRowContent>
              {/* Status sits on the name line, so the place gets the full row width. */}
              <ListRowTitle className="flex items-center gap-2.5 flex-wrap">
                {n}
                {ok && <Badge className="text-[13px]">{ok}</Badge>}
              </ListRowTitle>
              <ListRowDescription>{where}</ListRowDescription>
              <span
                className={
                  'live mt-1 inline-flex items-center gap-1.5 text-[12.5px] tabular-nums whitespace-nowrap ' +
                  (stale ? 'text-amber' : 'text-ink-2')
                }
              >
                <i className={'size-1.5 rounded-full flex-none ' + (stale ? 'bg-amber' : 'bg-green')}></i>
                {fresh}
                <span aria-hidden="true">·</span>
                <Battery pct={bat} />
                <span className="sr-only">bateria</span>
                {bat}%
              </span>
            </ListRowContent>
            {!ok && (
              <Chip onClick={() => c.go('easy-call')}>
                <Icon name="phone" size={14} /> Zadzwoń
              </Chip>
            )}
          </ListRow>
        ))}
      </List>
      <Note icon="lock" className="mt-3">
        Lokalizację widzi tylko rodzina i tylko w czasie alarmu. Udostępnianie wyłącza się samo po odwołaniu.
      </Note>
    </div>
  );
}
