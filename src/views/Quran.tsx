import { useEffect, useMemo, useRef, useState } from 'react';
import { QI, VD, SITE, RECITERS } from '../data';
import { useStored, today, dayNo } from '../lib/store';
import { norm, lev, withNum, makeIdx, tokOK } from '../lib/text';
import { copy, toast, go } from '../lib/app';
import { playVerses, stopAudio, useAudio } from '../lib/audio';
import { Ar, Head, Icon, Ring } from '../components/ui';

type Qst = { last: [number, number] | null; bm: [number, number][]; goal: number; read: Record<string, Record<string, number>> };
type Row = [string, string, string];
const QC: Record<number, Row[]> = {};
async function qget(s: number) {
  if (QC[s]) return QC[s];
  const r = await fetch(`./q/${s}.json`);
  if (!r.ok) throw new Error('load');
  return (QC[s] = (await r.json()) as Row[]);
}
const DEF: Qst = { last: null, bm: [], goal: 10, read: {} };

function Reader({ s, v, onClose, onReflect }: { s: number; v: number; onClose: () => void; onReflect: (ref: string, name: string) => void }) {
  const [data, setData] = useState<Row[] | null>(null);
  const [err, setErr] = useState(false);
  const [qst, setQ] = useStored<Qst>('quran', DEF);
  const [ui, setUi] = useStored<{ t: boolean; e: boolean; z: number }>('qui', { t: true, e: true, z: 30 });
  const [rec, setRec] = useStored<string>('audio', RECITERS[0][0]);
  const au = useAudio();
  const meta = QI[s - 1];
  const key = 'sur' + s;
  const rv = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setData(null);
    setErr(false);
    qget(s).then(setData, () => setErr(true));
    setQ((q) => ({ ...q, last: [s, v || 1] }));
  }, [s]); // eslint-disable-line
  useEffect(() => {
    if (!data) return;
    const el = v ? document.getElementById(`v${s}-${v}`) : rv.current;
    el?.scrollIntoView({ block: v ? 'center' : 'start' });
    const io = new IntersectionObserver((es) => {
      const add: string[] = [];
      for (const en of es) if (en.isIntersecting) add.push(s + ':' + (en.target as HTMLElement).dataset.n);
      if (!add.length) return;
      setQ((q) => {
        const t = today(), cur = { ...(q.read?.[t] || {}) };
        let ch = false;
        for (const k of add) if (!cur[k]) { cur[k] = 1; ch = true; }
        const last = add[add.length - 1].split(':').map(Number) as [number, number];
        return ch ? { ...q, read: { [t]: cur }, last } : { ...q, last };
      });
    }, { threshold: 0.6 });
    rv.current?.querySelectorAll('.rv').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [data]); // eslint-disable-line
  useEffect(() => {
    if (au.key === key && au.playing) document.getElementById(`v${s}-${au.queue[au.i]?.v}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [au.i, au.playing]); // eslint-disable-line
  const all = data ? data.map((_, i) => ({ s, v: i + 1 })) : [];
  const playing = au.key === key && au.playing;
  return (
    <div className="reader fade" ref={rv}>
      <div className="rhead glass">
        <button className="ghost" onClick={() => { stopAudio(); onClose(); }}><Icon n="left" size={18} /> Surahs</button>
        <div className="rtitle"><b>{s}. {meta[1]}</b><small>{meta[2]} · {meta[4]} verses</small></div>
        <div className="tog">
          <button className="btn sm" onClick={() => playVerses(key, all, playing ? au.i : 0)} disabled={!data}><Icon n={playing ? 'pause' : 'play'} size={16} /> {playing ? 'Pause' : 'Play surah'}</button>
          <label className="sr" htmlFor="rec">Reciter</label>
          <select id="rec" value={rec} onChange={(e) => { stopAudio(); setRec(e.target.value); }}>
            {RECITERS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
          </select>
          <button aria-pressed={ui.t} onClick={() => setUi({ ...ui, t: !ui.t })}>Transliteration</button>
          <button aria-pressed={ui.e} onClick={() => setUi({ ...ui, e: !ui.e })}>Meaning</button>
          <button aria-label="Smaller Arabic" onClick={() => setUi({ ...ui, z: Math.max(20, ui.z - 3) })}>A−</button>
          <button aria-label="Larger Arabic" onClick={() => setUi({ ...ui, z: Math.min(54, ui.z + 3) })}>A+</button>
        </div>
      </div>
      {err && <p>Couldn't load this surah. Check your connection and try again.</p>}
      {!data && !err && <div className="skel" aria-label="Loading">{[0, 1, 2].map((i) => <i key={i} />)}</div>}
      {data && (
        <>
          <div className="surahName"><Ar t={meta[3]} size={40} /></div>
          {s !== 1 && s !== 9 && <Ar className="bism" t="بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ" size={32} />}
          {data.map((x, i) => {
            const n = i + 1, bm = qst.bm.some((b) => b[0] === s && b[1] === n);
            const now = au.key === key && au.playing && au.i === i;
            return (
              <div className={`rv ${now ? 'now' : ''}`} id={`v${s}-${n}`} data-n={n} key={n}>
                <Ar t={withNum(x[0], n)} size={ui.z} />
                {ui.t && <p className="tr">{x[1]}</p>}
                {ui.e && <p className="en"><span className="vn">{s}:{n}</span> {x[2]}</p>}
                <div className="acts">
                  <button onClick={() => playVerses(key, all, i)} aria-pressed={now}><Icon n={now ? 'pause' : 'play'} size={16} /> {now ? 'Pause' : 'Play from here'}</button>
                  <button aria-pressed={bm} onClick={() => {
                    setQ((q) => ({ ...q, bm: bm ? q.bm.filter((b) => !(b[0] === s && b[1] === n)) : [[s, n], ...q.bm] }));
                    toast(bm ? 'Bookmark removed' : 'Bookmarked');
                  }}><Icon n="mark" size={16} /> {bm ? 'Saved' : 'Bookmark'}</button>
                  <button onClick={() => onReflect(`${s}:${n}`, meta[1])}><Icon n="pen" size={16} /> Reflect</button>
                  <button onClick={() => copy(`${x[0]}\n\n${x[2]}\n(Quran ${s}:${n})`)}><Icon n="copy" size={16} /> Copy</button>
                  <a href={`https://quran.com/${s}/${n}`} target="_blank" rel="noopener">Quran.com ↗</a>
                </div>
              </div>
            );
          })}
          <div className="row between">
            {s > 1 ? <a className="ghost btnlike" href={`#quran-${s - 1}`}><Icon n="left" size={16} /> {QI[s - 2][1]}</a> : <span />}
            {s < 114 && <a className="btn btnlike" href={`#quran-${s + 1}`}>{QI[s][1]} <Icon n="right" size={16} /></a>}
          </div>
        </>
      )}
    </div>
  );
}

let full: { s: number; idx: ReturnType<typeof makeIdx>; rows: Row[] }[] | null = null;

export default function Quran({ open }: { open: [number, number] | null }) {
  const [qst, setQ] = useStored<Qst>('quran', DEF);
  const [f, setF] = useState('');
  const [res, setRes] = useState<{ s: number; v: number; en: string }[] | null>(null);
  const [busy, setBusy] = useState('');
  const [ref, setRef] = useState<{ r: string; name: string } | null>(null);
  const read = Object.keys(qst.read?.[today()] || {}).length;
  const list = useMemo(() => {
    const q = norm(f).trim();
    if (!q || /^\d{1,3}:\d{1,3}$/.test(q)) return QI;
    return QI.filter((x) => String(x[0]) === q || norm(x[1] + ' ' + x[2]).includes(q) || norm(x[1]).replace(/\s/g, '').includes(q.replace(/\s/g, '')) || (q.length > 3 && lev(q, norm(x[1]).replace(/^al\s?/, '')) <= 2));
  }, [f]);
  const searchAll = async () => {
    const q = norm(f).trim();
    if (q.length < 3) return toast('Type at least three letters');
    const toks = q.split(/\s+/).filter(Boolean);
    if (!full) {
      full = [];
      for (let s = 1; s <= 114; s++) {
        setBusy(`Loading the Quran… ${Math.round((s / 114) * 100)}%`);
        const rows = await qget(s).catch(() => [] as Row[]);
        rows.forEach((r, i) => full!.push({ s: s * 1000 + i + 1, idx: makeIdx([r[2]]), rows: [r] }));
      }
    }
    setBusy('');
    const hits = full.filter((x) => toks.every((t) => tokOK(t, x.idx))).slice(0, 60).map((x) => ({ s: Math.floor(x.s / 1000), v: x.s % 1000, en: x.rows[0][2] }));
    setRes(hits);
  };
  const m = f.trim().match(/^(\d{1,3})\s*[:.]\s*(\d{1,3})$/);
  if (open) return (
    <section className="band"><div className="wrap narrow">
      <Reader s={open[0]} v={open[1]} onClose={() => go('quran')} onReflect={(r, name) => { setRef({ r, name }); go('reflect'); }} />
    </div></section>
  );
  return (
    <>
      <section className="band">
        <div className="wrap">
          <Head kick="Read and listen" title="The Quran" sub="All 114 surahs with the Arabic, transliteration and English meaning. Listen verse by verse, bookmark, set a daily goal and keep your reflections." />
          <div className="qtop">
            <div className="card goal">
              <Ring pct={read / qst.goal} size={84} stroke={7}>{read}</Ring>
              <div><small>Today's goal</small><b>{read} / {qst.goal} verses</b>
                <label className="small">Verses a day <select value={qst.goal} onChange={(e) => setQ({ ...qst, goal: +e.target.value })}>{[5, 10, 20, 50, 100].map((n) => <option key={n}>{n}</option>)}</select></label>
              </div>
            </div>
            <div className="card">
              <small>Continue reading</small>
              {qst.last ? <a className="btn btnlike" href={`#quran-${qst.last[0]}-${qst.last[1]}`}>{QI[qst.last[0] - 1][1]} {qst.last[0]}:{qst.last[1]}</a> : <p className="small">You haven't started yet.</p>}
            </div>
            <div className="card">
              <small>Bookmarks</small>
              {qst.bm.length ? <div className="chips">{qst.bm.slice(0, 10).map((b) => <a key={b.join(':')} className="chip" href={`#quran-${b[0]}-${b[1]}`}>{QI[b[0] - 1][1]} {b[0]}:{b[1]}</a>)}</div> : <p className="small">Tap Bookmark on any verse to save it here.</p>}
            </div>
          </div>
          <div className="searchBar">
            <Icon n="search" />
            <label className="sr" htmlFor="qs">Search the Quran</label>
            <input id="qs" type="search" value={f} onChange={(e) => { setF(e.target.value); setRes(null); }} onKeyDown={(e) => e.key === 'Enter' && !m && searchAll()} placeholder="Surah name or number, 2:255, or words in the meaning" />
            <button className="ghost sm" onClick={searchAll}>Search meanings</button>
          </div>
          {busy && <p className="small">{busy}</p>}
          {m && <p><a className="btn btnlike" href={`#quran-${m[1]}-${m[2]}`}>Open {m[1]}:{m[2]}</a></p>}
          {res && (
            <div className="hits">
              <p className="small">{res.length ? `${res.length}${res.length === 60 ? '+' : ''} verses mention this` : 'No verses found. Try another word.'}</p>
              {res.map((h) => <a key={h.s + ':' + h.v} className="hit" href={`#quran-${h.s}-${h.v}`}><b>{QI[h.s - 1][1]} {h.s}:{h.v}</b><span>{h.en}</span></a>)}
            </div>
          )}
          <div className="surahs">
            {list.map((x) => (
              <a key={x[0]} className="surah" href={`#quran-${x[0]}`}>
                <span className="n">{x[0]}</span>
                <span className="nm"><b>{x[1]}</b><small>{x[2]} · {x[4]} verses</small></span>
                <span className="sa" lang="ar">{x[3]}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
      <Reflect pick={ref} />
    </>
  );
}

function Reflect({ pick }: { pick: { r: string; name: string } | null }) {
  const [jr, setJr] = useStored<{ d: string; r: string; t: string }[]>('journal', []);
  const [txt, setTxt] = useState('');
  const i = dayNo() % VD.length, p = VD[i];
  const r = p.from === p.to ? `${p.from}` : `${p.from}-${p.to}`;
  const refNow = pick?.r || `${p.s}:${r}`;
  return (
    <section id="reflect" className="band deep">
      <div className="wrap">
        <h2>Verse of the day</h2>
        <p className="sub">“Will they not reflect upon the Quran?” (Muhammad 47:24). Read one verse slowly, answer the question for yourself, and keep your thoughts in a private journal on this device.</p>
        <div className="vod">
          <div className="vodText">
            <small>{p.name} {p.s}:{r.replace('-', '–')}</small>
            {p.v.map((v) => <div key={v.n}><Ar t={withNum(v.ar, v.n)} size={28} /><p className="tr">{v.tr}</p><p>{v.en}</p></div>)}
          </div>
          <div className="vodQ"><h3>Reflect</h3><p>{SITE.RQ[i]}</p><small>A new verse appears each day.</small></div>
        </div>
        <div className="card journal">
          <h3>Your reflection journal</h3>
          <label className="sr" htmlFor="jText">Your reflection</label>
          <textarea id="jText" rows={4} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder={pick ? `Your reflection on ${pick.name} ${pick.r}` : 'What does this verse ask of me today?'} />
          <div className="row">
            <button className="btn" onClick={() => {
              if (!txt.trim()) return toast('Write a few words first');
              setJr([{ d: today(), r: refNow, t: txt.trim() }, ...jr]);
              setTxt('');
              toast('Saved to your journal');
            }}>Save reflection</button>
            <span className="small">Saved only on this device · Quran {refNow}</span>
          </div>
          {jr.map((j, k) => (
            <div className="jent" key={k}>
              <div><small>{j.d} · Quran {j.r}</small><p>{j.t}</p></div>
              <button className="iconBtn" aria-label="Delete this reflection" onClick={() => setJr(jr.filter((_, x) => x !== k))}><Icon n="close" size={18} /></button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
