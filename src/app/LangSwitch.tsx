import { useEffect, useRef, useState } from 'react';
import { LANGS, setLang, useLang } from '@/i18n/lang';
import { Icon } from '@/ui/icons';

/** The small "PL" pill in the top bar: one tap shows the three languages, a second picks one. */
export function LangSwitch() {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', off, true);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', off, true);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  const cur = LANGS.find(l => l.id === lang) ?? LANGS[0];
  return (
    <div ref={ref} className="lang-switch relative mr-1.5">
      <button
        className="inline-flex items-center justify-center h-8 min-w-8 px-2.5 rounded-full text-[12px] font-semibold tracking-[0.02em] text-ink [background:rgb(11_13_18_/_5%)] motion-safe:[transition:transform_0.16s_var(--ease-out)] motion-safe:active:scale-[.97]"
        aria-label="Język aplikacji"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(o => !o)}
      >
        {cur.short}
      </button>
      {open && (
        <div
          className="absolute right-0 top-[calc(100%+6px)] z-30 w-44 p-1.5 rounded-2xl bg-surface [box-shadow:0_16px_40px_-12px_rgb(11_13_18_/_30%),_0_0_0_0.5px_var(--hair-2)] origin-top-right motion-safe:animate-[rise_0.2s_var(--out)_both]"
          role="group"
          aria-label="Język aplikacji"
        >
          {LANGS.map(l => (
            <button
              key={l.id}
              lang={l.id}
              aria-pressed={l.id === lang}
              className="w-full flex items-center justify-between h-10 px-3 rounded-xl text-[15px] text-left text-ink hover:bg-fill aria-pressed:font-semibold"
              onClick={() => {
                setLang(l.id);
                setOpen(false);
              }}
            >
              <span translate="no">{l.name}</span>
              {l.id === lang && <Icon name="check" size={18} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
