import { SITE, DM } from '../data';
import { useStored } from '../lib/store';
import { startSession, startProg } from '../lib/app';
import { Ar } from '../components/ui';

export default function Finder() {
  const [qa, setQa] = useStored<Record<string, string>>('quiz', {});
  const p = SITE.PATHS.find((x) => x.id === qa.p);
  let g = p && SITE.PROGS.find((x) => x.id === SITE.P2G[p.id]);
  let tn = '';
  if (p && g) {
    if (qa.time === '40' && ['sihr', 'eye', 'protect'].includes(p.id)) g = SITE.PROGS.find((x) => x.id === 'full40')!;
    if (qa.time && SITE.MIN[g.s] > +qa.time) {
      tn = `The ${g.t.toLowerCase()} session takes about ${SITE.MIN[g.s]} minutes, so the program starts you on the 10-minute core ruqya. Add more when you can.`;
      g = SITE.PROGS.find((x) => x.id === 'found')!;
    }
  }
  const sick = p && (['ill', 'anx', 'sleep', 'other'].includes(p.id) || qa.len === 'm');
  return (
    <section id="finder" className="band">
      <div className="wrap">
        <h2>Ruqya finder</h2>
        <p className="sub">Answer four quick questions. You'll get a plan grounded in the Quran and Sunnah, a session for today and a day-by-day program to stay consistent.</p>
        <div className="quiz">
          {SITE.QZ.map((q, i) => (
            <div key={q.k} className="qblock">
              <div className="qt"><span>{i + 1}</span>{q.q}</div>
              <div className="opts">
                {q.o.map(([v, t]) => (
                  <button key={v} className="chip" aria-pressed={qa[q.k] === v} onClick={() => setQa({ ...qa, [q.k]: v })}>{t}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {p && g && (
          <div className="planWrap fade">
            {qa.doc === 'n' && sick && (
              <div className="healthCall">
                <b>Please see a doctor as well.</b> The Prophet ﷺ said: “Seek treatment, for Allah has not created a disease without creating a cure for it” (Abu Dawud 3855). Ruqya and medicine work together. <a href="#safe">Why this matters</a>
              </div>
            )}
            <div className="plan">
              <div className="card">
                <span className="small">{p.t}</span>
                <h3>Your plan</h3>
                <ol>{p.steps.map((s, i) => <li key={i} dangerouslySetInnerHTML={{ __html: s }} />)}</ol>
                <div className="row">
                  <button className="btn" onClick={() => startSession(g!.s)}>Recite today's session now</button>
                  <button className="ghost" onClick={() => startProg(g!.id)}>Start the {g.d}-day {g.t.toLowerCase()} program</button>
                </div>
                {tn && <p className="small">{tn}</p>}
              </div>
              <div className="card warm">
                <h3>Supplications for this</h3>
                {p.dua.map((id) => {
                  const d = DM[id];
                  return (
                    <div key={id} className="mini">
                      <b>{d.t}</b>
                      <Ar t={d.ar} size={21} />
                      <span className="small">{d.src}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
