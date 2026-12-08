import { getLang } from '@/i18n/lang';
import { tr } from '@/i18n/translate';
import { BEATS, beatOf } from '@/story/chapters';

/* coach mark: highlight what to tap on the current beat */
const COACHED = new WeakSet<Element>(),
  USED = new Set<string>();

/* apply once per frame and only on a real change, so the tip never blinks when coach() re-runs */
let readyWant = false,
  readyRaf = 0;

const setReady = (v: boolean) => {
  readyWant = v;
  cancelAnimationFrame(readyRaf);
  readyRaf = requestAnimationFrame(() =>
    document.querySelectorAll('.st-next, .ms-next').forEach(e => {
      if (e.classList.contains('ready') !== readyWant) e.classList.toggle('ready', readyWant);
    }),
  );
};

let tipRaf = 0;
/* The very first cue of a visit gets a spotlight, so people new to the prototype see where to tap. */
let firstEl: Element | null = null;

/** Does a label of width w, centred on x with its top at y (phone px), sit on someone's text? */
function coversText(ph: HTMLElement, target: Element, x: number, y: number, w: number, sx: number) {
  const pr = ph.getBoundingClientRect();
  for (const fx of [-0.45, -0.2, 0, 0.2, 0.45])
    for (const fy of [6, 15, 24]) {
      const hit = document.elementFromPoint(pr.left + (x + fx * w) * sx, pr.top + (y + fy) * sx);
      if (!hit || target.contains(hit) || hit.contains(target)) continue;
      if ([...hit.childNodes].some(n => n.nodeType === 3 && (n.textContent || '').trim())) return true;
    }
  return false;
}

/** Floating "Dotknij tutaj" label that follows the highlighted element. Pass nulls to remove it. */
export function coachTip(ph: HTMLElement | null, el?: Element | null) {
  cancelAnimationFrame(tipRaf);
  document.querySelectorAll('.coach-tip, .coach-spot').forEach(t => t.remove());
  if (!ph || !el) return;
  if (!firstEl) firstEl = el;
  const first = el === firstEl;
  const spot = first ? document.createElement('div') : null;
  if (spot) {
    spot.className = 'coach-spot';
    spot.setAttribute('aria-hidden', 'true');
    ph.appendChild(spot);
  }
  const tip = document.createElement('div');
  tip.className = first ? 'coach-tip first' : 'coach-tip';
  tip.setAttribute('aria-hidden', 'true');
  tip.innerHTML = '<span>Dotknij tutaj</span>';
  ph.appendChild(tip);
  const lab = tip.firstChild as HTMLElement;
  lab.textContent = tr('Dotknij tutaj', getLang());
  const w = lab.offsetWidth || 110,
    h = lab.offsetHeight || 32;
  /* Lowest point a label may reach: the phone's bottom, or the tab bar or story bar above it. */
  const floor = () => {
    const pr = ph.getBoundingClientRect(),
      sx = pr.width / ph.offsetWidth || 1;
    let y = ph.offsetHeight - 8;
    ph.querySelectorAll('.tabbar, .mstory').forEach(b => {
      const r = b.getBoundingClientRect();
      /* Only bars that are actually on top count; a sheet covers them. */
      const top = r.height ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
      if (top && b.contains(top)) y = Math.min(y, (r.top - pr.top) / sx - 6);
    });
    return y;
  };
  const tick = () => {
    if (!el.isConnected || !el.classList.contains('coach')) {
      tip.remove();
      spot?.remove();
      return;
    }
    const pr = ph.getBoundingClientRect(),
      r = el.getBoundingClientRect();
    const sx = pr.width / ph.offsetWidth || 1;
    const x = (r.left + r.width / 2 - pr.left) / sx,
      top = (r.top - pr.top) / sx,
      bot = (r.bottom - pr.top) / sx;
    const W = ph.offsetWidth,
      m = 10,
      left = (r.left - pr.left) / sx,
      right = (r.right - pr.left) / sx,
      cy = Math.round((top + bot) / 2);
    /* Free space between the button's own label and its right edge. */
    const rg = document.createRange();
    rg.selectNodeContents(el);
    const free = right - ((rg.getBoundingClientRect().right || r.right) - pr.left) / sx;
    /* Never cover text: wide buttons get the full label inside their right end when there is
       clear room, narrow ones get it beside them, and otherwise it goes above (or below). */
    const fitsIn = bot - top <= 72 && free >= w + 32;
    const free2 = (k: number, y: number) => !coversText(ph, el, k, y, w, sx);
    const mode = fitsIn
      ? 'in'
      : W - right >= w + 22 && free2(right + 12 + w / 2, cy - 15)
        ? 'side-r'
        : left >= w + 22 && free2(left - 12 - w / 2, cy - 15)
          ? 'side-l'
          : top >= 56 && free2(x, top - 42)
            ? 'above'
            : top >= 56 && free2(right - w / 2 - 8, top - 42)
              ? 'above-r'
              : top >= 56 && free2(left + w / 2 + 8, top - 42)
                ? 'above-l'
                : bot + 16 + h <= floor()
                  ? 'below'
                  : 'edge';
    for (const k of ['in', 'side-r', 'side-l', 'below', 'edge']) tip.classList.toggle(k, k === mode);
    /* Above-right and above-left are the plain "above" label, with its arrow near that end. */
    const ax = mode === 'above-r' ? right - w / 2 - 8 : mode === 'above-l' ? left + w / 2 + 8 : x;
    /* Above/below: keep the label on screen and shift only the pill, so the arrow still points at x. */
    const cx = Math.min(Math.max(ax, w / 2 + m), W - w / 2 - m);
    const [tx, ty, dx] =
      mode === 'in'
        ? [right - w / 2 - 8, cy, 0]
        : mode === 'edge'
          ? [right - w / 2 - 14, top - h / 2 + 8, 0]
          : mode === 'side-r'
            ? [right + 12 + w / 2, cy, 0]
            : mode === 'side-l'
              ? [left - 12 - w / 2, cy, 0]
              : [ax, mode === 'below' ? bot + 12 : top - 12, cx - ax];
    tip.style.setProperty('--dx', Math.round(dx) + 'px');
    if (spot) {
      spot.style.transform = `translate(${Math.round(left - 6)}px, ${Math.round(top - 6)}px)`;
      spot.style.width = Math.round(right - left + 12) + 'px';
      spot.style.height = Math.round(bot - top + 12) + 'px';
    }
    tip.style.transform = `translate(${Math.round(tx)}px, ${Math.round(ty)}px)`;
    const vis = bot > 40 && top < ph.offsetHeight - 40;
    tip.style.opacity = vis ? '' : '0';
    tipRaf = requestAnimationFrame(tick);
  };
  tick();
}

let coachTimers: ReturnType<typeof setTimeout>[] = [];

/** Highlight what to tap for the current beat; marks "next chapter" ready on the last beat. */
export function coach(i: number, route: string, retry?: boolean): boolean {
  if (!retry) {
    coachTimers.forEach(clearTimeout);
    coachTimers = [];
  }
  document.querySelectorAll('.coach').forEach(e => e.classList.remove('coach'));
  coachTip(null);
  setReady(false);
  const b = (BEATS[i] || []).find(x => x[0] === route);
  if (!b || !b[2]) {
    if (b && beatOf(i, route) === BEATS[i].length - 1) setReady(true);
    return false;
  }
  const ph = document.querySelector<HTMLElement>('.phone');
  if (!ph) return false;
  const ok = (x: HTMLElement | null | undefined): x is HTMLElement =>
    !!x &&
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
    coachTip(ph, sheetBtn);
    const offS = () => {
      ph.removeEventListener('pointerdown', offS, true);
      sheetBtn.classList.remove('coach');
      coachTip(null);
    };
    ph.addEventListener('pointerdown', offS, true);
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
  try {
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  } catch {}
  coachTip(ph, el);
  const target = el;
  const off = (ev: Event) => {
    ph.removeEventListener('pointerdown', off, true);
    target.classList.remove('coach');
    coachTip(null);
    if (target.contains(ev.target as Node | null)) {
      COACHED.add(target);
      if (used) USED.add(route + '|' + used);
    }
    const still = () =>
      (location.hash.slice(1).split('?')[0] || 'today') === route && !document.querySelector('.phone .coach');
    coachTimers = [700, 1200, 1800, 2600, 3600, 5000].map(ms =>
      setTimeout(() => {
        if (still()) coach(i, route, true);
      }, ms),
    );
  };
  ph.addEventListener('pointerdown', off, true);
  return true;
}
