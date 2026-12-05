import { useSyncExternalStore } from 'react';

/**
 * Tiny History-API router. Every page on TypeBlitz has its own real URL so
 * search engines (and AdSense reviewers) can reach and index each page.
 */

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

function getSnapshot() {
  return window.location.pathname + window.location.search;
}

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  if (typeof window === 'undefined') return;
  if (to === getSnapshot()) {
    window.scrollTo({ top: 0 });
    return;
  }
  if (opts.replace) window.history.replaceState(null, '', to);
  else window.history.pushState(null, '', to);
  window.scrollTo({ top: 0 });
  listeners.forEach((l) => l());
}

export function useLocation(): { path: string; search: URLSearchParams } {
  const full = useSyncExternalStore(subscribe, getSnapshot, () => '/');
  const [pathPart, query = ''] = full.split('?');
  const path = pathPart.length > 1 ? pathPart.replace(/\/+$/, '') : pathPart;
  return { path, search: new URLSearchParams(query) };
}
