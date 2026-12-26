import { useMemo, useState, useDeferredValue } from 'react';
import { DUAS, DUA_IDX, DUA_CATS, findVerse } from '../data';
import { norm, tokOK, withNum } from '../lib/text';
import { copy } from '../lib/app';
import { Ar, Head, Icon } from '../components/ui';

export default function Duas() {
  const [raw, setRaw] = useState('');
  const [cat, setCat] = useState('All');
  const q = useDeferredValue(raw);
  const { hit, list } = useMemo(() => {
    const m = q.trim().match(/^(\d{1,3})\s*[:.]\s*(\d{1,3})/);
    let hit = null as null | { s: number; v: number; name?: string; ar?: string; tr?: string; en?: string };
    if (m) {
      const s = +m[1], v = +m[2], p = findVerse(s, v), vv = p?.v.find((x) => x.n === v);
      hit = { s, v, name: p?.name, ...(vv || {}) };
    }
    const toks = norm(q).trim().split(/\s+/).filter((t) => t && !/^\d+:?\d*$/.test(t));
    const list = m && !toks.length ? [] : DUAS.filter((d) => (cat === 'All' || d.c === cat) && (!toks.length || toks.every((t) => tokOK(t, DUA_IDX.get(d.id)!))));
    return { hit, list };
  }, [q, cat]);
  return (
    <section className="band">
      <div className="wrap">
        <Head kick="Dua library" title="Authentic supplications" sub="Every supplication here is from the Quran or a hadith graded authentic, with its reference. Search forgives spelling slips, and a verse number like 2:255 shows that verse." />
        <div className="searchBar">
          <Icon n="search" />
          <label className="sr" htmlFor="q">Search supplications</label>
          <input id="q" type="search" value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="Search: pain, eye, sleep, 2:255…" />
          {raw && <button className="iconBtn" aria-label="Clear search" onClick={() => setRaw('')}><Icon n="close" size={18} /></button>}
        </div>
        <div className="chips scroll" role="tablist" aria-label="Categories">
          {DUA_CATS.map((c) => <button key={c} className="chip" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <p className="small count">{list.length} supplication{list.length === 1 ? '' : 's'}</p>
        <div className="grid2">
          {hit && (
            <article className="card dua hit">
              <div className="top"><h3>Quran {hit.s}:{hit.v}{hit.name ? ' · ' + hit.name : ''}</h3><span className="tag">Quran</span></div>
              {hit.ar ? <><Ar t={withNum(hit.ar, hit.v)} /><p className="tr">{hit.tr}</p><p>{hit.en}</p></> : <p className="small">This verse isn't in the ruqya collection. Open it in the Quran reader.</p>}
              <p className="ref"><a href={`#quran-${hit.s}-${hit.v}`}>Open in the Quran reader</a></p>
            </article>
          )}
          {list.map((d) => (
            <article key={d.id} className="card dua">
              <div className="top"><h3>{d.t}</h3><span className="tag">{d.c}</span></div>
              <Ar t={d.ar} />
              <p className="tr">{d.tr}</p>
              <p>{d.en}</p>
              {d.note && <p className="small">{d.note}</p>}
              <div className="foot">
                <span className="ref">{d.n && <span className="times">× {d.n}</span>} {d.url ? <a href={d.url} target="_blank" rel="noopener">{d.src} ↗</a> : d.src}</span>
                <button className="iconBtn" aria-label={`Copy ${d.t}`} onClick={() => copy(`${d.t}\n\n${d.ar}\n\n${d.tr}\n\n${d.en}\n\n(${d.src})`)}><Icon n="copy" size={18} /></button>
              </div>
            </article>
          ))}
        </div>
        {!list.length && !hit && <p className="small">Nothing matches “{raw}”. Try another word, a verse number like 2:255, or choose All.</p>}
      </div>
    </section>
  );
}
