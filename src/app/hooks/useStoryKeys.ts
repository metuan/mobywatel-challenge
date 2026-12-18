import { useEffect } from 'react';
import type { RefObject } from 'react';

/** Leave vertical scrolling and all widget shortcuts to the browser. */
export function useStoryKeys({
  enabled,
  step,
  kbdRef,
}: {
  enabled: boolean;
  step: (d: number) => void;
  kbdRef: RefObject<boolean>;
}) {
  useEffect(() => {
    if (!enabled) return;
    const move = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (
        document.querySelector('dialog[open],[role="dialog"]') ||
        (e.target as HTMLElement).closest(
          'input,textarea,select,[contenteditable=true],[role=group],[role=tablist],[role=slider]',
        )
      )
        return;
      e.preventDefault();
      kbdRef.current = true;
      step(e.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', move);
    return () => window.removeEventListener('keydown', move);
  }, [enabled, kbdRef, step]);
}
