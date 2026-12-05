import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { navigate } from '../../router';

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/** Real <a href> (crawlable) that switches pages client-side without a reload. */
export default function Link({ href, onClick, children, ...rest }: LinkProps) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (!href.startsWith('/') || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(href);
  };
  return (
    <a href={href} onClick={handle} {...rest}>
      {children}
    </a>
  );
}
