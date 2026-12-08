/*
 * The app's JSX runtime: React's own, plus translation of visible text.
 *
 * Any host element (div, span, button…) that carries Polish words in its children or in
 * aria-label, placeholder, title or alt is rendered through <Localized>, which reads the
 * language from LangContext and translates at render time. Screens keep plain Polish JSX,
 * and data defined at module level is translated where it reaches the screen.
 * Elements with no words (icons, layout) go straight to React, untouched.
 */
import { Fragment, jsx as reactJsx, jsxs as reactJsxs } from 'react/jsx-runtime';
import { localize } from '@/i18n/localize';

export { Fragment };
export type { JSX } from 'react/jsx-runtime';

type Props = Record<string, unknown>;

export function jsx(type: unknown, props: Props, key?: string) {
  const [t, p] = localize(type, props);
  return reactJsx(t as never, p, key);
}

export function jsxs(type: unknown, props: Props, key?: string) {
  const [t, p] = localize(type, props);
  return reactJsxs(t as never, p, key);
}
