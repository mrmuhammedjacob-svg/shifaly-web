import { useSyncExternalStore } from 'react';
import { verseAudio, RECITERS } from '../data';
import { getStored } from './store';
import { toast } from './app';

/** Verse-by-verse recitation. One player for the whole site, so only one recitation plays at a time. */
type Ref = { s: number; v: number };
type State = { queue: Ref[]; i: number; playing: boolean; key: string };
let st: State = { queue: [], i: 0, playing: false, key: '' };
const subs = new Set<() => void>();
const emit = (p: Partial<State>) => {
  st = { ...st, ...p };
  subs.forEach((f) => f());
};
let el: HTMLAudioElement | null = null;
let failed = false;

export const reciter = () => {
  const r = getStored<string>('audio', RECITERS[0][0]);
  return RECITERS.some(([k]) => k === r) ? r : RECITERS[0][0];
};

function audio() {
  if (el) return el;
  el = new Audio();
  el.preload = 'auto';
  el.addEventListener('ended', () => {
    if (st.i < st.queue.length - 1) playAt(st.i + 1);
    else emit({ playing: false });
  });
  el.addEventListener('error', () => {
    if (!st.playing) return;
    emit({ playing: false });
    if (!failed) toast("Recitation can't play here. Use the Quran.com link, or open the installed app");
    failed = true;
  });
  return el;
}

function playAt(i: number) {
  const a = audio();
  const r = st.queue[i];
  if (!r) return;
  emit({ i, playing: true });
  a.src = verseAudio(reciter(), r.s, r.v);
  a.play().catch(() => {
    emit({ playing: false });
    if (!failed) toast("Recitation can't play here. Use the Quran.com link, or open the installed app");
    failed = true;
  });
  // fetch the next verse early so playback runs on without a gap
  const n = st.queue[i + 1];
  if (n) {
    const pre = new Audio();
    pre.preload = 'auto';
    pre.src = verseAudio(reciter(), n.s, n.v);
  }
}

/** Start or toggle a queue of verses. `key` names what started it, so its own button can show pause. */
export function playVerses(key: string, queue: Ref[], start = 0) {
  if (st.key === key && st.playing) {
    audio().pause();
    emit({ playing: false });
    return;
  }
  if (st.key === key && !st.playing && el?.src && st.i === start) {
    emit({ playing: true });
    el.play().catch(() => emit({ playing: false }));
    return;
  }
  emit({ key, queue, i: start });
  playAt(start);
}
export function stopAudio() {
  el?.pause();
  emit({ playing: false, key: '' });
}

export function useAudio() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => st,
  );
}
