import { cn } from '@/lib/utils';
import {
  List,
  ListItem,
  ListItemChevron,
  ListItemContent,
  ListItemDescription,
  ListItemTitle,
} from '@/components/ui/list';
import { Lead, Title } from '@/components/ui/typography';
import { Segmented } from '@/components/ui/segmented';
import { useState } from 'react';
import { Icon } from '@/ui/icons';
import type { Ctx } from '@/types';

/* 6. Family calendar: a date tile on the left, the same shape for every row, red only for what is urgent */
const RANGE: Record<string, number> = { week: 7, month: 31, all: 90 };

export function Calendar(c: Ctx) {
  const [range, setRange] = useState('all');
  const items: [string, string, string, string, number, string, number?][] = [
    ['28', 'lis', 'Wypłata 800+', 'Zosia', 4, 'p800'],
    ['6', 'gru', 'OC Toyota Yaris', 'Ty i Tomasz', 12, 'car', 1],
    ['15', 'gru', 'Kardiolog', 'Zosia', 21, 'visit-1'],
    ['31', 'gru', 'Szczepienie MMR', 'Zosia', 37, 'vacc'],
    ['4', 'sty', 'Paszport traci ważność', 'Zosia', 41, 'renew-pass'],
    ['26', 'sty', 'Dowód osobisty', 'Tata', 63, 'member-tata'],
    ['14', 'lut', 'Przegląd techniczny', 'Toyota Yaris', 82, 'car'],
  ];
  const shown = items.filter(x => x[4] <= RANGE[range]);
  /* the only thing this week is a payout that needs nothing from anyone */
  const calm = shown.every(x => x[5] === 'p800');
  return (
    <div>
      <Title>Kalendarz rodziny</Title>
      <Lead>Przy każdym terminie widzisz, co zrobić dalej.</Lead>
      <Segmented
        className="mb-3"
        label="Zakres"
        value={range}
        onValueChange={setRange}
        options={[
          ['week', 'Ten tydzień'],
          ['month', 'Ten miesiąc'],
          ['all', '90 dni'],
        ]}
      />
      {calm && (
        <div className="calm flex gap-3 items-center rounded-[22px] bg-green-soft p-4 mb-3 motion-safe:animate-[fade-up_0.3s_var(--ease-out)_both]">
          <span className="size-10 rounded-full bg-surface text-green grid place-items-center flex-none">
            <Icon name="check" size={20} />
          </span>
          <div>
            <div className="font-semibold text-[16px]">Wszystko załatwione na ten tydzień</div>
            <div className="text-[14px] text-ink-2">Wypłata 800+ przyjdzie sama. Nic nie musisz robić.</div>
          </div>
        </div>
      )}
      <List>
        {shown.map(([d, m, t, w, left, r, urg]) => (
          <ListItem key={t} as="button" className={cn('gap-3.5', urg && 'urg')} onClick={() => c.go(r)}>
            <span className="flex-none w-11 h-12 rounded-[12px] bg-fill flex flex-col items-center justify-center leading-none [&_b]:text-[18px] [&_b]:font-[650] [&_b]:tracking-[-0.02em] [&_b]:[font-variant-numeric:tabular-nums] [&_small]:text-[11px] [&_small]:text-ink-2 [&_small]:mt-0.75">
              <b>{d}</b>
              <small>{m}</small>
            </span>
            <ListItemContent>
              <ListItemTitle>{t}</ListItemTitle>
              <ListItemDescription>{w}</ListItemDescription>
            </ListItemContent>
            <span className="text-[13px] text-ink-2 whitespace-nowrap [font-variant-numeric:tabular-nums]">
              {left === 4 ? 'za 4 dni' : `za ${left} dni`}
            </span>
            <ListItemChevron size={16} />
          </ListItem>
        ))}
      </List>
    </div>
  );
}
