import { useState } from 'react';
import { LS, SITE } from '../data';
import { useStored, today, dkey } from '../lib/store';
import { toast, type Log } from '../lib/app';
import { Ar, Head, Icon } from '../components/ui';

type Qst = { goal: number; read: Record<string, Record<string, number>> };

export default function Grow() {
  const [done, setDone] = useStored<Record<string, string>>('iman', {});
  const [cur, setCur] = useState<number | null>(null);
  const first = LS.lessons.findIndex((l) => !done[l.id]);
  const idx = cur ?? (first < 0 ? 0 : first);
  const l = LS.lessons[idx], u = LS.units[l.u];
  const n = Object.keys(done).length;
  const show = (i: number) => { setCur(i); document.getElementById('lesson')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  return (
    <>
      <section className="band">
        <div className="wrap">
          <Head kick="Journey of iman" title="Grow your iman" sub="17 units and 69 short lessons, each with evidence from the Quran and Sunnah, a question to reflect on and one action for the day." />
          <div className="progressLine"><span style={{ width: (n / LS.lessons.length) * 100 + '%' }} /></div>
          <p className="small">{n} of {LS.lessons.length} lessons done</p>
          <div className="lesson fade" id="lesson" key={l.id}>
            <article className="card">
              <small>Unit {l.u + 1}: {u.t} · Lesson {idx + 1} of {LS.lessons.length}</small>
              <h2>{l.t}</h2>
              {l.b.map((p, i) => <p key={i}>{p}</p>)}
              {l.ev.map((e, i) => (
                <blockquote key={i} className="ev">
                  {e.ar && <Ar t={e.ar} size={24} />}
                  <p>{e.en} <cite>({e.ref})</cite></p>
                </blockquote>
              ))}
            </article>
            <div className="lside">
              <div className="card deepCard"><h3>Reflect</h3><p>{l.r}</p></div>
              <div className="card warm">
                <h3>Today's action</h3>
                <p>{l.a}</p>
                <button className={done[l.id] ? 'ghost' : 'btn'} onClick={() => {
                  const d = { ...done };
                  if (d[l.id]) delete d[l.id]; else { d[l.id] = today(); toast('May Allah accept it'); }
                  setDone(d);
                }}>{done[l.id] ? <><Icon n="check" size={18} /> Done. Undo</> : 'I did it'}</button>
              </div>
              <div className="row">
                {idx > 0 && <button className="ghost" onClick={() => show(idx - 1)}><Icon n="left" size={16} /> Previous</button>}
                {idx < LS.lessons.length - 1 && <button className="ghost" onClick={() => show(idx + 1)}>Next lesson <Icon n="right" size={16} /></button>}
              </div>
            </div>
          </div>
          <h3 className="mt">All lessons</h3>
          <div className="units">
            {LS.units.map((u, ui) => {
              const ls = LS.lessons.map((x, j) => [x, j] as const).filter(([x]) => x.u === ui);
              const d = ls.filter(([x]) => done[x.id]).length;
              return (
                <details key={ui} className="unit" open={ui === l.u}>
                  <summary><span className="un">{ui + 1}</span><b>{u.t}</b><span className="uar" lang="ar">{u.ar}</span><small>{d}/{ls.length}</small></summary>
                  {ls.map(([x, j]) => (
                    <button key={x.id} className={`lrow ${j === idx ? 'cur' : ''}`} onClick={() => show(j)}>
                      <span>{x.t}</span>{done[x.id] && <span className="ok"><Icon n="check" size={16} /></span>}
                    </button>
                  ))}
                </details>
              );
            })}
          </div>
        </div>
      </section>
      <Habits />
    </>
  );
}

function Habits() {
  const [hb, setHb] = useStored<Record<string, Record<string, number>>>('habits', {});
  const [log] = useStored<Log>('log', {});
  const [q] = useStored<Qst>('quran', { goal: 10, read: {} });
  const [iman] = useStored<Record<string, string>>('iman', {});
  const auto: Record<string, (d: string) => boolean> = {
    morn: (d) => !!log[d]?.m,
    eve: (d) => !!log[d]?.e,
    sleep: (d) => !!log[d]?.s,
    quran: (d) => d === today() && Object.keys(q.read?.[d] || {}).length >= (q.goal || 10),
    learn: (d) => Object.values(iman).includes(d),
  };
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return dkey(d); });
  const on = (id: string, d: string) => !!hb[d]?.[id] || !!auto[id]?.(d);
  const streak = (id: string) => { let c = 0; const d = new Date(); if (!on(id, dkey(d))) d.setDate(d.getDate() - 1); while (on(id, dkey(d))) { c++; d.setDate(d.getDate() - 1); } return c; };
  const t = today();
  return (
    <section className="band tint" id="habits">
      <div className="wrap">
        <h2>Daily habits</h2>
        <p className="sub">Nine small habits that keep you steady. Some tick themselves when you finish them elsewhere.</p>
        <div className="habits">
          {SITE.HB.map(([id, name]) => {
            const isOn = on(id, t);
            return (
              <div key={id} className={`habit card ${isOn ? 'on' : ''}`}>
                <button className="hcheck" aria-pressed={isOn} disabled={!!auto[id]?.(t)} onClick={() => setHb({ ...hb, [t]: { ...(hb[t] || {}), [id]: hb[t]?.[id] ? 0 : 1 } })} aria-label={name}>
                  {isOn && <Icon n="check" size={18} />}
                </button>
                <div className="hname"><b>{name}</b><small>{auto[id] ? 'Ticks itself · ' : ''}{streak(id)} day streak</small></div>
                <div className="week" aria-hidden="true">{days.map((d) => <i key={d} className={on(id, d) ? 'on' : ''} />)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
