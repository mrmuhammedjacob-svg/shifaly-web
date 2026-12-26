import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { getStored, setStored, today, dkey, addDays } from './store';
import { SITE } from '../data';

/* ---------- toasts ---------- */
type ToastFn = (m: string) => void;
let toastFn: ToastFn = () => {};
export const setToaster = (f: ToastFn) => (toastFn = f);
export const toast = (m: string) => toastFn(m);

/* ---------- haptics: native on the phone app, vibration on the web ---------- */
export function tapFeel(strong = false) {
  try {
    if (Capacitor.isNativePlatform()) void Haptics.impact({ style: strong ? ImpactStyle.Medium : ImpactStyle.Light });
    else navigator.vibrate?.(strong ? [40, 60, 40] : 10);
  } catch { /* ignore */ }
}

/* ---------- copy ---------- */
export async function copy(text: string, ok = 'Copied') {
  try {
    await navigator.clipboard.writeText(text);
    toast(ok);
    return true;
  } catch {
    toast('Copy is blocked here. Select the text instead');
    return false;
  }
}

/* ---------- navigation on the hash ---------- */
export const go = (id: string) => {
  if (location.hash === '#' + id) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = id;
};

/* ---------- daily log, stats and programs ---------- */
export type Day = { k?: number; m?: number; e?: number; s?: number; n?: number; ses?: number; [x: string]: number | undefined };
export type Log = Record<string, Day>;
export type Stats = { ses: number; tas: number; m: number; e: number; s: number; n: number; [x: string]: number };
export type Prog = { id: string; start: string; done: Record<string, number> } | null;

export const getLog = () => getStored<Log>('log', {});
export const getStats = () => getStored<Stats>('stats', { ses: 0, tas: 0, m: 0, e: 0, s: 0, n: 0 });

export function markDay(field: string, add = 1) {
  const log = { ...getLog() };
  const t = today();
  const d = { ...(log[t] || {}) };
  d[field] = (d[field] || 0) + add;
  log[t] = d;
  setStored('log', log);
}
export function bumpStat(field: string, by = 1) {
  const s = { ...getStats() };
  s[field] = (s[field] || 0) + by;
  setStored('stats', s);
}

const kept = (log: Log, k: string) => {
  const x = log[k];
  return !!x && !!(x.k || x.m || x.e || x.ses);
};
export function streaks(log: Log) {
  let cur = 0;
  const d = new Date();
  if (!kept(log, dkey(d))) d.setDate(d.getDate() - 1);
  while (kept(log, dkey(d))) {
    cur++;
    d.setDate(d.getDate() - 1);
  }
  let best = 0, run = 0, prev: number | null = null;
  for (const k of Object.keys(log).filter((k) => kept(log, k)).sort()) {
    const t = new Date(k + 'T12:00').getTime();
    run = prev !== null && (t - prev) / 864e5 < 1.5 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  return { cur, best: Math.max(best, cur) };
}

export function sessionDone(sessionKey: string) {
  markDay('ses');
  bumpStat('ses');
  const prog = getStored<Prog>('prog', null);
  if (prog && SITE.PROGS.find((p) => p.id === prog.id)?.s === sessionKey) {
    setStored('prog', { ...prog, done: { ...prog.done, [today()]: 1 } });
  }
}

export function startProg(id: string) {
  setStored<Prog>('prog', { id, start: today(), done: {} });
  go('programs');
  toast('Program started. Day 1 today');
}

export function startSession(k: string) {
  setStored('player', { s: k, i: 0, c: {} });
  go('session');
}

export function progDay(prog: NonNullable<Prog>, days: number) {
  const t = today();
  let n = 1;
  while (n <= days && addDays(prog.start, n) <= t) n++;
  return n;
}

/** Which adhkar set fits this hour. */
export function setForNow() {
  const h = new Date().getHours();
  if (h < 3) return 'n';
  if (h < 5) return 'n';
  if (h < 12) return 'm';
  if (h < 20) return 'e';
  return 's';
}
export const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? 'Peaceful night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};
