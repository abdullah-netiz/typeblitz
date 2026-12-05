import { useSyncExternalStore } from 'react';

/**
 * A tiny bridge so content/mode pages can know who is signed in without
 * importing Firebase (which keeps them safe to prerender at build time).
 * App.tsx publishes the current user here.
 */
export interface AuthSnapshot {
  name: string;
  getToken: () => Promise<string>;
}

let current: AuthSnapshot | null = null;
const listeners = new Set<() => void>();

export function publishAuth(next: AuthSnapshot | null) {
  current = next;
  listeners.forEach((l) => l());
}

export function useAuthSnapshot() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => current,
    () => null,
  );
}

export const API_URL: string = (import.meta.env.VITE_API_URL as string | undefined) ?? '';
