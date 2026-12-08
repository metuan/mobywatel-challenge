/* Development twin of jsx-runtime.ts: same translation, React's dev checks and source locations. */
import { Fragment, jsxDEV as reactJsxDEV } from 'react/jsx-dev-runtime';
import { localize } from '@/i18n/localize';

export { Fragment };
export type { JSX } from 'react/jsx-dev-runtime';

export function jsxDEV(
  type: unknown,
  props: Record<string, unknown>,
  key: string | undefined,
  isStatic: boolean,
  source?: unknown,
  self?: unknown,
) {
  const [t, p] = localize(type, props);
  return reactJsxDEV(t as never, p, key, isStatic, source as never, self);
}
