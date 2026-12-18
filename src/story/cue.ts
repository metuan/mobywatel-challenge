import { getLang } from '@/i18n/lang';
import { tr } from '@/i18n/translate';
import { reducedMotion } from '@/lib/env';

/** Mount in the active phone (or inside its modal) so zoom, clipping and focus stay local. */
export function showCue(target: HTMLElement, signal: AbortSignal) {
  const host = target.closest<HTMLElement>('.phone, .companion, .sheet');
  if (!host) return;
  const pane = target.closest<HTMLElement>('.scroll, .sheet, .lock, .wt8, .overflow-y-auto') || host;
  const tip = document.createElement('button');
  tip.type = 'button';
  tip.className = 'coach-tip';
  const touch = matchMedia('(pointer: coarse)');
  const label =
    target.getAttribute('aria-label') ||
    target.querySelector('b')?.innerText ||
    target.innerText.trim().split('\n')[0];
  const pointSideways = target.matches('.avatar-btn, .ph.add, .link');
  host.appendChild(tip);

  const place = () => {
    if (!target.isConnected || !target.classList.contains('coach')) {
      tip.remove();
      pane.classList.remove('cue-above', 'cue-below');
      return;
    }
    const frame = host.getBoundingClientRect();
    const area = pane.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    // getBoundingClientRect reports screen pixels. The desktop phones use CSS zoom.
    const scale = frame.width / host.offsetWidth;
    if (!scale) return;
    const top = (r.top - frame.top) / scale;
    const bottom = (r.bottom - frame.top) / scale;
    const left = (r.left - frame.left) / scale;
    const right = (r.right - frame.left) / scale;
    const bar = host.querySelector<HTMLElement>('.mstory.takeover');
    const minY = Math.max((area.top - frame.top) / scale, bar?.offsetHeight || 0);
    const maxY = (area.bottom - frame.top) / scale;
    const above = (top + bottom) / 2 < minY;
    const below = (top + bottom) / 2 > maxY;
    if (pane !== host) {
      pane.classList.toggle('cue-above', above);
      pane.classList.toggle('cue-below', below);
    }
    const text = tr(
      above ? 'Przewiń w górę' : below ? 'Przewiń w dół' : touch.matches ? 'Dotknij tutaj' : 'Kliknij tutaj',
      getLang(),
    );
    if (tip.textContent !== text) {
      tip.textContent = text;
      tip.setAttribute('aria-label', label ? text + ' · ' + label : text);
    }
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const width = host.clientWidth;
    const sideRoom = Math.max(left, width - right) - w;
    const gap = 13;
    const mid = (left + right) / 2;
    let x = Math.max(10, Math.min(mid - w / 2, width - w - 10));
    let y: number;
    let arrow: string;
    if (above || below) {
      // The visitor can read a long form before scrolling to its action. Never confirm offscreen.
      x = (width - w) / 2;
      arrow = below ? 'down' : 'up';
      y = below ? maxY - h - 14 : minY + 14;
    } else if (pointSideways && sideRoom >= gap) {
      const onLeft = left > width - right;
      const offset = Math.min(gap, Math.max(10, sideRoom - 5));
      arrow = onLeft ? 'right' : 'left';
      x = onLeft ? left - w - offset : right + offset;
      y = (top + bottom - h) / 2;
    } else if (top - minY >= h + gap + 2 && !target.matches('[data-switch-dad]')) {
      arrow = 'down';
      y = top - h - gap;
    } else {
      arrow = 'up';
      y = bottom + gap;
    }
    tip.dataset.arrow = arrow;
    tip.dataset.scroll = above || below ? 'true' : 'false';
    tip.style.left = Math.round(x) + 'px';
    tip.style.top = Math.round(y + host.scrollTop) + 'px';
    tip.style.setProperty('--pointer', above || below ? '50%' : Math.round(mid - x) + 'px');
  };

  tip.addEventListener('click', () => {
    // Recheck the position in case new content moved the button since the last paint.
    place();
    if (!tip.isConnected) return;
    if (tip.dataset.scroll === 'true') {
      target.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'instant' : 'smooth' });
    } else {
      target.click();
    }
  });
  let frame = 0;
  const update = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(place);
  };
  const resize = new ResizeObserver(update);
  resize.observe(pane);
  resize.observe(target);
  // Notifications can move the action without resizing the button or its scroll pane.
  const content = new MutationObserver(update);
  content.observe(pane, { childList: true, subtree: true });
  host.addEventListener('scroll', update, { capture: true, passive: true, signal });
  window.addEventListener('resize', update, { signal });
  touch.addEventListener('change', update, { signal });
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    content.disconnect();
    pane.classList.remove('cue-above', 'cue-below');
    tip.remove();
  });
  place();
}
