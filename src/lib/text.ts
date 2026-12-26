/** Ported from the Shifaly app: the dua font lacks some Quran marks, so any text using them is set in the Hafs font. */
const QURAN_MARKS = /[\u0656\u0657\u065C\u065E\u0671\u06D6-\u06ED]/;
const plainSukun = (t: string) => t.replace(/\u0652/g, '\u06E1');
export const isQuranText = (t: string) => QURAN_MARKS.test(t);
/** Everything is set in the Hafs font, where U+0652 is the mushaf's small circle, so a du'a's ordinary sukun becomes U+06E1. */
export function arabicDisplay(t: string): string {
  if (!QURAN_MARKS.test(t)) return plainSukun(t);
  if (!t.includes('\u06E1')) return plainSukun(t);
  return t.replace(/^[^﴿]*(?=﴿[^٠-٩])/, plainSukun);
}

export const norm = (s: string) =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u06d6-\u06ed]/g, '')
    .toLowerCase()
    .replace(/[ʿʾ'`’‘]/g, '')
    .replace(/-/g, ' ')
    .replace(/[^a-z0-9\u0600-\u06ff:\s]/g, ' ');

export const lev = (a: string, b: string) => {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const m = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let p = m[0];
    m[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = m[j];
      m[j] = Math.min(m[j] + 1, m[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = t;
    }
  }
  return m[b.length];
};

export type Idx = { w: string; words: string[] };
export const makeIdx = (parts: string[]): Idx => {
  const w = norm(parts.join(' '));
  return { w, words: [...new Set(w.split(/\s+/).filter(Boolean))] };
};
export const tokOK = (t: string, ix: Idx) =>
  ix.w.includes(t) ||
  (t.length >= 4 &&
    ix.words.some(
      (x) =>
        (x.startsWith(t.slice(0, -1)) && x.length >= t.length - 1) ||
        lev(t, x.slice(0, t.length + 1)) <= (t.length >= 7 ? 2 : 1) ||
        lev(t, x) <= (t.length >= 7 ? 2 : 1),
    ));
export const ad = (n: number | string) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
/** A verse with its number in ornate brackets, as printed in the mushaf. */
export const withNum = (ar: string, n: number) => `${ar} ﴿${ad(n)}﴾`;
