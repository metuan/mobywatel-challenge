import { Dialog as DialogPrimitive } from 'radix-ui';
import { useRef, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * A bottom sheet inside the phone frame (Radix Dialog: focus trap, Escape, labelled dialog).
 * It renders into `container` rather than the page body, so it stays inside the phone.
 * `onDismiss` runs for Escape and taps on the dimmed backdrop; leave it out for a sheet
 * that must be finished with its own buttons.
 */
export function Sheet({
  container,
  title,
  onDismiss,
  onPointerDown,
  className,
  children,
}: {
  container: HTMLElement | null;
  title: string;
  onDismiss?: () => void;
  onPointerDown?: (e: PointerEvent<HTMLDivElement>) => void;
  className?: string;
  children: ReactNode;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  return (
    <DialogPrimitive.Root open onOpenChange={open => !open && onDismiss?.()}>
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Overlay
          data-slot="sheet-overlay"
          className={cn(
            // `sheet-bg` stays as the hook for the close animation and the story coach.
            'sheet-bg absolute inset-0 z-40 flex items-end bg-[rgb(11_13_18/40%)]',
            'motion-safe:animate-overlay-in',
          )}
        >
          <DialogPrimitive.Content
            data-slot="sheet"
            aria-describedby={undefined}
            onPointerDown={onPointerDown}
            ref={sheetRef}
            onOpenAutoFocus={e => {
              e.preventDefault();
              openerRef.current =
                document.activeElement instanceof HTMLElement ? document.activeElement : null;
              sheetRef.current?.focus({ preventScroll: true });
            }}
            onCloseAutoFocus={e => {
              if (openerRef.current?.isConnected) {
                e.preventDefault();
                openerRef.current.focus({ preventScroll: true });
              }
            }}
            className={cn(
              'sheet max-h-[92%] w-full overflow-y-auto overscroll-contain rounded-t-[22px] bg-background px-4 pt-2 pb-[30px] shadow-card outline-none',
              'motion-safe:animate-sheet-up touch-pan-y motion-safe:will-change-transform',
              'contrast-more:shadow-[0_0_0_1px_var(--ink)]',
              // drag handle
              'before:mx-auto before:mb-3 before:block before:h-[5px] before:w-10 before:cursor-grab before:rounded-[3px] before:bg-[#c7c7cc] before:content-[""]',
              // content swaps crossfade
              '*:motion-safe:animate-swap-in',
              className,
            )}
          >
            <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
            {children}
          </DialogPrimitive.Content>
        </DialogPrimitive.Overlay>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
