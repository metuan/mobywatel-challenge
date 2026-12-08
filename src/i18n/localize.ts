import { createElement } from 'react';
import type { ReactNode } from 'react';
import { useLang } from '@/i18n/lang';
import { tr, trChildren } from '@/i18n/translate';

type Props = Record<string, unknown>;

const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'] as const;
const words = (v: unknown) => typeof v === 'string' && /\p{L}/u.test(v);

function hasText(props: Props) {
  const ch = props.children;
  return words(ch) || (Array.isArray(ch) && ch.some(words)) || ATTRS.some(a => words(props[a]));
}

/** A host element whose text follows the language in LangContext. */
function Localized({ $tag, ...props }: Props & { $tag: string }) {
  const lang = useLang();
  const { children, ...rest } = props;
  if (lang !== 'pl') for (const a of ATTRS) if (typeof rest[a] === 'string') rest[a] = tr(rest[a], lang);
  /* Spread the children so React sees them as static, as the JSX they came from. */
  return createElement($tag, rest, ...trChildren(children as ReactNode, lang));
}

/** Swap a host element that has words in it for <Localized>; leave everything else alone. */
export function localize(type: unknown, props: Props): [unknown, Props] {
  if (typeof type !== 'string' || !props || !hasText(props)) return [type, props];
  return [Localized, { ...props, $tag: type }];
}
