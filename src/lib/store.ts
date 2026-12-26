import { useSyncExternalStore } from 'react';

/** Everything is kept on this device under "ruqya." keys, the same keys as the earlier site, so progress carries over. */
const PREFIX = 'ruqya.';
const cache = new Map<string, unknown>();
const subs = new Map<string, Set<() => void>>();

function read<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  let v: T = fallback;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw) v = JSON.parse(raw) as T;
  } catch { /* storage blocked: keep the fallback */ }
  cache.set(key, v);
  return v;
}

export function getStored<T>(key: string, fallback: T): T {
  return read(key, fallback);
}

export function setStored<T>(key: string, value: T) {
  cache.set(key, value);
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* ignore */ }
  subs.get(key)?.forEach((f) => f());
}

export function useStored<T>(key: string, fallback: T): [T, (v: T | ((p: T) => T)) => void] {
  const value = useSyncExternalStore(
    (cb) => {
      if (!subs.has(key)) subs.set(key, new Set());
      subs.get(key)!.add(cb);
      return () => subs.get(key)!.delete(cb);
    },
    () => read(key, fallback),
  );
  const set = (v: T | ((p: T) => T)) => {
    const next = typeof v === 'function' ? (v as (p: T) => T)(read(key, fallback)) : v;
    setStored(key, next);
  };
  return [value, set];
}

export const BACKUP_KEYS = ['player', 'ui', 'quiz', 'prog', 'log', 'stats', 'az', 'tas', 'badges', 'journal', 'quran', 'qui', 'iman', 'habits', 'audio', 'theme'];

/* ---------- dates ---------- */
export const dkey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => dkey(new Date());
export const addDays = (k: string, n: number) => {
  const d = new Date(k + 'T12:00');
  d.setDate(d.getDate() + n);
  return dkey(d);
};
export const dayNo = () => {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
};
