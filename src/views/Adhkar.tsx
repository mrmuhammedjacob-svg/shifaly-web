import { useState } from 'react';
import { SETS, ITEMS, azKey } from '../data';
import { useStored, today } from '../lib/store';
import { setForNow, streaks, toast, markDay, bumpStat, tapFeel, type Log } from '../lib/app';
import { Ar, Head, Ring, Icon } from '../components/ui';
import Tasbih from './Tasbih';

type Az = { d: string; c: Record<string, number> };

export default function Adhkar() {
  const [az, setAz] = useStored<Az>('az', { d: '', c: {} });
  const [log] = useStored<Log>('log', {});
  const [sk, setSk] = useState(setForNow());
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const c = az.d === today() ? az.c : {};
  const set = SETS.find((s) => s.k === sk)!;
  const done = set.ids.filter((id) => (c[azKey(sk, id)] || 0) >= ITEMS[id].n).length;
  const s = streaks(log);
  const tap = (id: string) => {
    const k = azKey(sk, id), z = ITEMS[id];
    const cur = c[k] || 0;
    const nc = { ...c, [k]: cur >= z.n ? 0 : cur + 1 };
    setAz({ d: today(), c: nc });
    tapFeel(cur + 1 === z.n);
    const all = set.ids.every((x) => (nc[azKey(sk, x)] || 0) >= ITEMS[x].n);
    const l = log[today()] || {};
    if (all && !l[sk]) {
      markDay(sk);
      bumpStat(sk);
      toast(set.t + ' adhkar complete. May Allah accept it');
    }
  };
  return (
    <>
      <section className="band">
        <div className="wrap">
          <Head kick="Daily fortress" title="Adhkar" sub="The Prophet ﷺ taught words of remembrance for the morning and evening, after prayer, before sleep, the night, waking, tahajjud, home and the mosque, food and travel, and hardship. Tap the counter each time you say one. Counts reset each day." />
          <div className="azTop">
            <Ring pct={done / set.ids.length} size={88} stroke={7}>{Math.round((done / set.ids.length) * 100)}%</Ring>
            <div><b className="big">{done}/{set.ids.length}</b><span className="small"> done in {set.t.toLowerCase()}</span></div>
            <div><b className="big">{s.cur}</b><span className="small"> day streak</span></div>
            <div><b className="big">{s.best}</b><span className="small"> best</span></div>
          </div>
          <div className="tabs scroll" role="tablist" aria-label="Adhkar sets">
            {SETS.map((x) => (
              <button key={x.k} role="tab" aria-selected={x.k === sk} onClick={() => setSk(x.k)}>{x.t}</button>
            ))}
          </div>
          <div className="azList" key={sk}>
            {set.ids.map((id, j) => {
              const z = ITEMS[id], n = c[azKey(sk, id)] || 0, fin = n >= z.n;
              const long = z.ar.length > 600 && !open[id];
              return (
                <article key={id} className={`zk card fade ${fin ? 'done' : ''}`} style={{ animationDelay: Math.min(j, 8) * 30 + 'ms' }}>
                  <div className="zt">
                    <h3>{z.t}</h3>
                    {z.ar && (long ? (
                      <button className="link" onClick={() => setOpen({ ...open, [id]: true })}>Show the full Arabic</button>
                    ) : <Ar t={z.ar} />)}
                    {z.tr && <p className="tr">{z.tr}</p>}
                    <p>{z.en}</p>
                    {z.v && <p className="virtue"><Icon n="star" size={15} /> {z.v}</p>}
                    <p className="ref">{z.n > 1 && <span className="times">× {z.n}</span>} {z.ref}</p>
                  </div>
                  <button className={`cbtn ${fin ? 'fin' : ''}`} onClick={() => tap(id)} aria-label={`Count ${z.t}, ${n} of ${z.n}`}>
                    <Ring pct={n / z.n} size={64} stroke={5}>{fin ? <Icon n="check" /> : `${n}/${z.n}`}</Ring>
                    <small>{fin ? 'done' : 'tap'}</small>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <Tasbih />
    </>
  );
}
