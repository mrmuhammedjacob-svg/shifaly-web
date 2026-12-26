import { SITE } from '../data';
import { useStored, today, addDays } from '../lib/store';
import { startProg, startSession, progDay, type Prog } from '../lib/app';
import { Head } from '../components/ui';

export default function Programs() {
  const [prog, setProg] = useStored<Prog>('prog', null);
  const p = prog && SITE.PROGS.find((x) => x.id === prog.id);
  const t = today();
  return (
    <section className="band">
      <div className="wrap">
        <Head kick="Stay consistent" title="Day-by-day programs" sub={<>The Sunnah sets no fixed number of days for ruqya. What it praises is consistency: “The most beloved deeds to Allah are those done regularly, even if small” (Bukhari 6464). A program simply keeps you going. Finishing today's session in the player marks the day.</>} />
        {!prog || !p ? (
          <div className="progs">
            {SITE.PROGS.map((x) => (
              <article key={x.id} className="card prog">
                <span className="len">{x.d} days</span>
                <h3>{x.t}</h3>
                <p className="small">{x.w}</p>
                <p className="small">Daily: {SITE.S[x.s].n}</p>
                <button className="btn" onClick={() => startProg(x.id)}>Start</button>
              </article>
            ))}
          </div>
        ) : (() => {
          const dayN = progDay(prog, p.d);
          const cells = Array.from({ length: p.d }, (_, i) => addDays(prog.start, i));
          const done = cells.filter((k) => prog.done[k]).length;
          const over = dayN > p.d, complete = done >= p.d;
          return (
            <article className="card progOn fade">
              <div className="row between">
                <div><small>{p.d}-day program</small><h2>{p.t}</h2></div>
                <b className="big">{complete ? 'Complete' : over ? 'Finished' : `Day ${dayN} of ${p.d}`}</b>
              </div>
              <p className="small">{done} of {p.d} days done. {prog.done[t] ? 'Today is done. May Allah accept it.' : over ? '' : `Today: ${SITE.S[p.s].n}.`} Missed a day? Just carry on. Allah loves the one who returns.</p>
              <div className="days">{cells.map((k, i) => <i key={k} title={`Day ${i + 1}`} className={`${prog.done[k] ? 'd' : ''} ${k === t ? 't' : ''} ${!prog.done[k] && k < t ? 'm' : ''}`} />)}</div>
              <div className="row">
                {!over && <button className="btn" onClick={() => startSession(p.s)}>{prog.done[t] ? 'Recite again' : "Start today's session"}</button>}
                {!over && <button className="ghost" onClick={() => { const d = { ...prog.done }; if (d[t]) delete d[t]; else d[t] = 1; setProg({ ...prog, done: d }); }}>{prog.done[t] ? 'Unmark today' : 'Mark today done'}</button>}
                <button className="ghost" onClick={() => setProg(null)}>{over ? 'Choose another program' : 'End program'}</button>
              </div>
            </article>
          );
        })()}
      </div>
    </section>
  );
}
