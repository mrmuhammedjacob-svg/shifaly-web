import app from './app.json';
import lessons from './lessons.json';
import verses from './verses.json';
import extra from './extra.json';
import qidx from './qidx.json';
import site from './site.json';
import { makeIdx, type Idx } from '../lib/text';

const A = app as unknown as { items: Record<string, Item>; sets: [string, string, string[]][]; qd: Item[]; sd: Item[]; duas: Dua[] };

export type Verse = { n: number; ar: string; tr: string; en: string };
export type Passage = { s: number; name: string; mean: string; from: number; to: number; v: Verse[] };
export type Item = { id: string; t: string; n: number; ar: string; tr: string; en: string; ref: string; v: string };
export type Dua = { id: string; c: string; t: string; ar: string; tr: string; en: string; src: string; u?: string; url?: string; note?: string; n?: string };
export type Lesson = { id: string; u: number; t: string; b: string[]; ev: { ar?: string; en: string; ref: string; q?: number }[]; r: string; a: string };
export type Unit = { t: string; ar: string; sub: string };

export const V = verses as Passage[];
export const P: Record<string, Passage> = {};
V.forEach((p) => (P[p.s + ':' + p.from] = p));
export const VD = (extra as { vd: Passage[]; qd: Passage[] }).vd;
const XQ = (extra as { vd: Passage[]; qd: Passage[] }).qd;
export const findVerse = (s: number, v: number) => [...V, ...XQ, ...VD].find((p) => p.s === s && p.from <= v && v <= p.to) || null;

/** [id, transliterated name, meaning, Arabic name, verses, type letter] */
export const QI = qidx as [number, string, string, string, number, string][];

export const ITEMS = A.items;
const night = (site as unknown as { night: Item[] }).night;
night.forEach((d) => (ITEMS[d.id] = d));
export type AdhkarSet = { k: string; t: string; ids: string[] };
export const SETS: AdhkarSet[] = [];
for (const [k, t, ids] of A.sets) {
  SETS.push({ k, t, ids });
  if (k === 's') SETS.push({ k: 'n', t: 'Night', ids: night.map((d) => d.id) });
}

export const quranUrl = (r: string) => {
  const m = String(r).match(/(\d{1,3}):(\d{1,3})(?:[–-](\d{1,3}))?/);
  return m ? `https://quran.com/${m[1]}/${m[2]}${m[3] ? '-' + m[3] : ''}` : 'https://quran.com';
};
export const sn = (u: string) => 'https://sunnah.com/' + u;

export const DUAS: Dua[] = A.duas.map((d) => ({ ...d, url: d.u ? sn(d.u) : undefined }));
for (const d of A.qd) DUAS.push({ id: d.id, c: 'Quranic', t: d.t, ar: d.ar, tr: d.tr, en: d.en, src: d.ref, note: d.v, url: quranUrl(d.ref) });
for (const d of A.sd) DUAS.push({ id: d.id, c: 'Prophetic', t: d.t, ar: d.ar, tr: d.tr, en: d.en, src: d.ref, note: d.v, url: 'https://sunnah.com/search?q=' + encodeURIComponent(d.ref) });
export const DM: Record<string, Dua> = {};
DUAS.forEach((d) => (DM[d.id] = d));
export const DUA_IDX = new Map<string, Idx>(DUAS.map((d) => [d.id, makeIdx([d.t, d.en, d.tr, d.c, d.note || '', d.src, d.ar])]));
export const DUA_CATS = ['All', 'Healing', 'Protection', 'Evil eye', 'Anxiety', 'Sleep', 'Daily life', 'Quranic', 'Prophetic'];

export const LS = lessons as { units: Unit[]; lessons: Lesson[] };

type Site = {
  S: Record<string, { n: string; k: string[] }>;
  PATHS: { id: string; t: string; s: string; steps: string[]; dua: string[] }[];
  PROGS: { id: string; t: string; d: number; s: string; w: string }[];
  QZ: { k: string; q: string; o: [string, string][] }[];
  MIN: Record<string, number>;
  P2G: Record<string, string>;
  NOTE: Record<string, string>;
  ORD: string[];
  TP: { t: string; ar: string; n: number }[];
  BG: [string, string][];
  GOOD: string[];
  BAD: string[];
  FAQ: [string, string][];
  RQ: string[];
  FAM: [string, string][];
  HB: [string, string][];
};
export const SITE = site as unknown as Site;

/** Reciters with verse-by-verse recordings on Quran.com's audio host. */
export const RECITERS: [string, string][] = [
  ['Alafasy', 'Mishary Alafasy'],
  ['Sudais', 'Abdur-Rahman as-Sudais'],
  ['Shuraym', "Sa'ud ash-Shuraym"],
  ['Shatri', 'Abu Bakr ash-Shatri'],
  ['Minshawi/Murattal', 'Muhammad al-Minshawi'],
  ['AbdulBaset/Murattal', 'Abdul Basit'],
];
export const verseAudio = (r: string, s: number, v: number) =>
  `https://verses.quran.com/${r}/mp3/${String(s).padStart(3, '0')}${String(v).padStart(3, '0')}.mp3`;

export const CONTACT = { name: 'Abu Asad', email: 'ruqya@justmuslim.org' };
const NIGHT_IDS = new Set(night.map((d) => d.id));
/** Saved count key, kept the same as the earlier site so today's counts carry over. */
export const azKey = (setKey: string, id: string) => setKey + (NIGHT_IDS.has(id) ? id : 'a_' + id);
