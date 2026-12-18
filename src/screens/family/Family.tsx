import { dadStates, dadStatus } from '@/data/demo';
import {
  List,
  ListItem,
  ListItemChevron,
  ListItemContent,
  ListItemDescription,
  ListItemTitle,
} from '@/components/ui/list';
import { Display, Muted, Subtitle } from '@/components/ui/typography';
import { useState } from 'react';
import { LocalSheet } from '@/ui/LocalSheet';
import { Av, GRow, Label, LeadIcon } from '@/ui/primitives';
import type { AppState, Ctx } from '@/types';

/** Who you can add, by the legal relationship that decides what you may see and do. */
const ROLES: [role: NonNullable<AppState['inviteRole']>, t: string, s: string][] = [
  ['adult', 'Dorosły', 'Partner, dorosłe dziecko. Sam decyduje, co Ci pokaże.'],
  ['child', 'Dziecko do 13 lat', 'Widzisz jego dokumenty i sprawy. Dodamy je z rejestru PESEL.'],
  ['teen', 'Nastolatek 13–17 lat', 'Widzisz terminy i dokumenty. Dane o zdrowiu tylko za jego zgodą.'],
  ['senior', 'Rodzic lub senior', 'Pomagasz na podstawie pełnomocnictwa, które on sam podpisze.'],
];

export function Family(c: Ctx) {
  const [add, setAdd] = useState(false);
  const fam = [
    ['A', 'Anna', 'Ty', 'Dowód do 2031', '', 'profile'],
    ['Z', 'Zosia', 'Córka, 6 lat', 'Paszport · 41 dni', 'red', 'member-zosia'],
    ...(c.s.babyDone ? [['J', 'Julia', 'Córka, 9 dni', '800+ w drodze', '', 'baby-done']] : []),
    ['T', 'Tomasz', 'Partner', 'Wspólne sprawy', '', 'member-tomasz'],
    ['S', 'Stanisław', 'Tata', dadStates[dadStatus(c.s)], '', 'member-tata'],
  ];
  return (
    <div>
      <Display>Bliscy</Display>
      <List>
        {fam.map(([i, n, r, f, red, go]) => (
          <ListItem key={n} as="button" className="min-h-[76px]" onClick={() => c.go(go)}>
            <span aria-hidden="true" data-family-avatar={i}>
              <Av i={i} size={44} />
            </span>
            <ListItemContent>
              <ListItemTitle className="text-[17px]">
                {n} <span className="font-normal text-sm text-ink-2">{r}</span>
              </ListItemTitle>
              <ListItemDescription className={red ? 'text-red' : 'text-ink-2'}>{f}</ListItemDescription>
            </ListItemContent>
            <ListItemChevron size={16} />
          </ListItem>
        ))}
        <ListItem as="button" className="add-person" onClick={() => setAdd(true)}>
          <LeadIcon ic="plus" />
          <ListItemContent>
            <ListItemTitle>Dodaj osobę</ListItemTitle>
          </ListItemContent>
        </ListItem>
      </List>
      <LocalSheet open={add} title="Kogo dodajesz?" onClose={() => setAdd(false)}>
        <Subtitle className="mb-1">Kogo dodajesz?</Subtitle>
        <Muted as="p" className="mt-0 mb-3">
          Od tego zależy, co zobaczysz i co możesz załatwić w imieniu tej osoby.
        </Muted>
        <List>
          {ROLES.map(([k, t, s2]) => (
            <ListItem
              key={k}
              as="button"
              onClick={() => {
                setAdd(false);
                c.set({ inviteRole: k });
                c.go('invite');
              }}
            >
              <ListItemContent>
                <ListItemTitle>{t}</ListItemTitle>
                <ListItemDescription>{s2}</ListItemDescription>
              </ListItemContent>
              <ListItemChevron size={16} />
            </ListItem>
          ))}
        </List>
      </LocalSheet>
      <Label t="Wspólne" />
      <List>
        <GRow ic="list" t="Kalendarz rodziny" onClick={() => c.go('calendar')} />
        <GRow ic="pin" t="Gdzie jest rodzina" s="Tylko podczas alarmu" onClick={() => c.go('family-map')} />
        <GRow ic="shield" t="Plan kryzysowy" v="2 miejsca" onClick={() => c.go('plan')} />
        <GRow ic="lock" t="Uprawnienia" s="Kto co widzi i do kiedy" onClick={() => c.go('consents')} />
      </List>
    </div>
  );
}

export function Fam({
  who,
  st,
  tone,
}: {
  who: 'anna' | 'zosia' | 'tomasz' | 'tata';
  st: string;
  tone: string;
}) {
  const p = {
    anna: ['AN', '#22408f', 'Ty'],
    zosia: ['ZN', '#b0533f', 'Zosia'],
    tomasz: ['TN', '#3d5a80', 'Tomasz'],
    tata: ['SN', '#1c7a4c', 'Tata'],
  }[who];
  return (
    <div className="lfam flex flex-col items-center gap-0.75 text-[11px]">
      <span
        className="av [.lfam_&]:w-9 [.lfam_&]:h-9 [.lfam_&]:rounded-[50%] [.lfam_&]:grid [.lfam_&]:place-items-center [.lfam_&]:text-[11.5px] [.lfam_&]:font-bold [.lfam_&]:relative rounded-[50%] text-ink grid place-items-center flex-none relative [letter-spacing:0] [.avstack_&]:[box-shadow:0_0_0_2px_var(--surface)] [.avstack_&]:-ml-2 [.avstack_&:first-child]:ml-0 [.avstack_&]:[background:#dcdee3] [.fhead_&]:[background:#dcdee3] [background:#e6e7eb] font-semibold [.tv-person_&]:bg-white [.tv-person_&]:[box-shadow:0_0_0_0.5px_var(--hair-2),_0_8px_20px_-10px_rgb(11_13_18_/_25%)] [.tv-person:first-child_&]:bg-ink [.tv-person:first-child_&]:text-white [.sg-twist_&]:flex-none [.call-av_&]:relative [.call-av_&]:z-1 [.call-av_&]:[background:#2a3140]! [.call-av_&]:text-white! [.call-av_&]:text-[40px]! [.sg-twist_>_span&]:flex-none [.sg-twist_>_span&]:grid [.sg-twist_>_span&]:flex-row [.sg-twist_>_span&]:gap-0 [.sg-twist_>_span&]:self-center"
        style={{ background: p[1] }}
      >
        {p[0]}
        <i
          className={
            '[.lfam_&]:absolute [.lfam_&]:-right-0.5 [.lfam_&]:-bottom-0.5 [.lfam_&]:w-3.25 [.lfam_&]:h-3.25 [.lfam_&]:rounded-[50%] [.lfam_&]:[border:2.5px_solid_#14161c] [.lfam_&]:[background:#8a8f99] [.lfam_&]:[transition:background_0.3s] [.lfam_&.ok]:[background:#3ccf7e] [.lfam_&.warn]:[background:#ffb020] ' +
            tone
          }
        ></i>
      </span>
      <span className="[.lfam_&]:font-semibold">{p[2]}</span>
      <span className="[.lfam_&]:opacity-[0.65]">{st}</span>
    </div>
  );
}
