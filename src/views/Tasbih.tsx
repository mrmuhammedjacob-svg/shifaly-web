import { useEffect, useRef } from 'react';
import { SITE } from '../data';
import { useStored, today } from '../lib/store';
import { toast, bumpStat, tapFeel, getStats, type Stats } from '../lib/app';
import { Ar, Icon } from '../components/ui';

type Tas = { p: number; c: number; chain: boolean; d: string; td: number; cn?: number };

export default function Tasbih() {
  const [tas, setTas] = useStored<Tas>('tas', { p: 0, c: 0, chain: false, d: today(), td: 0 });
  const [stats] = useStored<Stats>('stats', getStats());
  const box = useRef<HTMLDivElement>(null);
  const TP = SITE.TP.map((p, i) => (i === 9 ? { ...p, n: tas.cn || 99 } : p));
  const t: Tas = tas.d === today() ? tas : { ...tas, d: today(), td: 0 };
  const p = TP[t.p] || TP[0];
  const pct = p.n ? Math.min(1, t.c / p.n) : (t.c % 100) / 100;

  const tick = () => {
    const n = { ...t, c: t.c + 1, td: t.td + 1 };
    bumpStat('tas');
    tapFeel(!!p.n && n.c === p.n);
    if (p.n && n.c === p.n) {
      if (n.chain && n.p < 2) { n.p++; n.c = 0; toast('Next: ' + TP[n.p].t); }
      else toast(p.n + ' done. May Allah accept it');
    }
    setTas(n);
  };
  const tickRef = useRef(tick);
  tickRef.current = tick;
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || (e.target as HTMLElement).closest('input,textarea,select,button,summary')) return;
      const r = box.current?.getBoundingClientRect();
      if (r && r.top < innerHeight * 0.7 && r.bottom > innerHeight * 0.3) { e.preventDefault(); tickRef.current(); }
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);
  const full = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await box.current!.requestFullscreen();
    } catch { toast("Full screen isn't available here"); }
  };
  const C = 2 * Math.PI * 45;
  return (
    <section id="tasbih" className="band tint">
      <div className="wrap">
        <h2>Tasbih</h2>
        <p className="sub">Count your remembrance with a tap, or the space bar on a keyboard. “Shall I not tell you of the best of your deeds…? The remembrance of Allah” (Tirmidhi 3377).</p>
        <div className="tas">
          <div>
            <div className="chips">
              {TP.map((x, i) => (
                <button key={i} className="chip" aria-pressed={i === t.p} onClick={() => setTas({ ...t, p: i, c: 0 })}>{x.t}{x.n ? ' · ' + x.n : ''}</button>
              ))}
            </div>
            <label className="check">
              <input type="checkbox" checked={!!t.chain} onChange={(e) => setTas({ ...t, chain: e.target.checked, p: e.target.checked ? 0 : t.p, c: 0 })} />
              <span><b>After-prayer set</b><small>Run 33 Subḥān Allāh, 33 Alḥamdulillāh and 34 Allāhu akbar in a row (Muslim 597)</small></span>
            </label>
            <label className="field">Custom number
              <input id="tasCn" type="number" min={1} inputMode="numeric" value={tas.cn || 99} onChange={(e) => {
                const v = Math.max(1, Math.min(100000, parseInt(e.target.value) || 33));
                setTas({ ...t, cn: v, p: 9, c: 0 });
              }} />
            </label>
            <p className="small">Today: {t.td.toLocaleString()} · All time: {(stats.tas || 0).toLocaleString()}</p>
          </div>
          <div className="tasMain" ref={box}>
            <button className="tasBtn" onClick={tick} aria-label={`Count. ${t.c} so far`}>
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="45" className="r0" />
                <circle cx="50" cy="50" r="45" className="r1" strokeDasharray={C} strokeDashoffset={C - C * pct} />
              </svg>
              <span>
                {p.ar && <Ar t={p.ar} size={26} />}
                <b>{t.c}</b>
                <small>{p.n ? 'of ' + p.n : p.t}</small>
              </span>
            </button>
            <div className="row">
              <button className="ghost" onClick={() => t.c > 0 && (setTas({ ...t, c: t.c - 1, td: Math.max(0, t.td - 1) }), bumpStat('tas', -1))}>Undo</button>
              <button className="ghost" onClick={() => setTas({ ...t, c: 0 })}>Reset</button>
              <button className="ghost" onClick={full}><Icon n="expand" size={18} /> Full screen</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
