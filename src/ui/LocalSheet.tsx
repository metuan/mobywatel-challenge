import type { ReactNode } from 'react';
import { Sheet } from '@/components/ui/sheet';
import { sheetDrag } from '@/app/gestures';

/**
 * A bottom sheet owned by one screen (sources, "what the assistant sees", "add a person").
 * It mounts into the phone frame like the app's own sheets and closes on Escape, a tap on the
 * dimmed backdrop, or a downward drag.
 */
export function LocalSheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <Sheet
      container={document.querySelector<HTMLElement>('.phone')}
      title={title}
      onDismiss={onClose}
      onPointerDown={e => sheetDrag(e, () => onClose())}
    >
      {children}
    </Sheet>
  );
}
