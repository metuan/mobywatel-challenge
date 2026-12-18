import { getLang } from '@/i18n/lang';
import { tr } from '@/i18n/translate';
import { BEATS, beatOf } from '@/story/chapters';
import { showCue } from '@/story/cue';

/* coach mark: highlight what to tap on the current beat */
let COACHED = new WeakSet<Element>();
const USED = new Set<string>();
let listener: AbortController | undefined;
let coachTimers: ReturnType<typeof setTimeout>[] = [];
function setReady(value: boolean) {
  document.querySelectorAll('.st-next,.ms-next').forEach(button => button.classList.toggle('ready', value));
}

function resetMark(retrying = false) {
  listener?.abort();
  if (!retrying) {
    coachTimers.forEach(clearTimeout);
    coachTimers = [];
  }
  document.querySelectorAll('.coach').forEach(e => e.classList.remove('coach'));
  setReady(false);
}

export function clearCoach() {
  resetMark();
  COACHED = new WeakSet();
  USED.clear();
}

export function coach(i: number, route: string, retrying = false): boolean {
  resetMark(retrying);
  listener = new AbortController();
  const b = (BEATS[i] || []).find(x => x[0] === route);
  if (!b || !b[2]) {
    if (b && beatOf(i, route) === BEATS[i].length - 1) setReady(true);
    return false;
  }
  const ph = document.querySelector<HTMLElement>('.stage');
  if (!ph) return false;
  const ok = (x: HTMLElement | null | undefined): x is HTMLElement =>
    !!x &&
    !!x.closest('.phone,.companion') &&
    !x.closest('.mstory,.story,.sheet-bg,.tabbar') &&
    !COACHED.has(x) &&
    !(x as HTMLButtonElement).disabled &&
    x.offsetParent !== null;
  const find = (sel: string | undefined): HTMLElement | null | undefined => {
    if (!sel) return null;
    if (sel[0] === '~')
      return [...ph.querySelectorAll<HTMLElement>('button,a,[role=button],.link')].find(
        /* the app may be in Ukrainian or English: match the label as it is shown */
        x => ok(x) && (x.textContent || '').includes(tr(sel.slice(1), getLang())),
      );
    return [...ph.querySelectorAll<HTMLElement>(sel)].find(ok);
  };
  const sheetBtn = [
    ...ph.querySelectorAll<HTMLElement>(
      '.sheet-bg [data-slot=actions] [data-slot=button]:not([data-variant=secondary])',
    ),
  ].find(x => x.offsetParent !== null && !COACHED.has(x));
  if (sheetBtn) {
    sheetBtn.classList.add('coach');
    showCue(sheetBtn, listener.signal);
    return true;
  }
  if (ph.querySelector('.sheet-bg'))
    return false; /* a sheet is open with nothing to tap: never point behind it */
  const sels = (Array.isArray(b[3]) ? b[3] : [b[3]]).filter(Boolean);
  let el: HTMLElement | null | undefined = null,
    used: string | null | undefined = null;
  for (let k = 0; k < sels.length && !el; k++) {
    if (k < sels.length - 1 && USED.has(route + '|' + sels[k])) continue;
    el = find(sels[k]);
    used = sels[k];
  }
  if (!el && !sels.length) {
    el =
      find('[data-slot=button]:not([data-variant=secondary]):not([data-variant=inverseSecondary])') ||
      find('.scroll button');
    used = null;
  }
  if (!el) {
    if (beatOf(i, route) === BEATS[i].length - 1) setReady(true);
    return false;
  }
  el.classList.add('coach');
  // Keep the heading in view while the visitor reviews the proposed data.
  if (!['move-2', 'move-3', 'baby-3', 'sign-2', 'letter-3', 'damage-3'].includes(route)) {
    const scroll = el.closest('.scroll')?.getBoundingClientRect();
    const control = el.getBoundingClientRect();
    if (scroll && (control.bottom > scroll.bottom || control.top < scroll.top)) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }
  const target = el;
  showCue(target, listener.signal);
  const off = (ev: Event) => {
    // Pressing a cue either scrolls to the action or forwards a single click to it.
    if ((ev.target as Element).closest('.coach-tip')) return;
    listener?.abort();
    target.classList.remove('coach');

    if (target.contains(ev.target as Node | null)) {
      COACHED.add(target);
      if (used) USED.add(route + '|' + used);
    }
    const still = () =>
      (location.hash.slice(1).split('?')[0] || 'today') === route && !document.querySelector('.stage .coach');
    coachTimers.forEach(clearTimeout);
    coachTimers = [700, 1200, 1800, 2600, 3600, 5000].map(ms =>
      setTimeout(() => {
        if (still()) coach(i, route, true);
      }, ms),
    );
  };
  ph.addEventListener('click', off, { capture: true, signal: listener.signal });
  return true;
}
