import { useRef } from 'react';
import { SITE, P, DM } from '../data';
import { useStored } from '../lib/store';
import { toast, sessionDone, tapFeel, go } from '../lib/app';
import { playVerses, useAudio } from '../lib/audio';
import { Ar, Icon } from '../components/ui';
import { withNum } from '../lib/text';

type St = { s: string; i: number; c: Record<string, number> };
type Ui = { tr: boolean; en: boolean; a: number };
const S = SITE.S;

const target = (k: string) => {
  if (k === 'prep' || k === 'close') return 0;
  if (k.startsWith('d:')) {
    const n = DM[k.slice(2)]?.n;
    return n === '7' || n === '3 + 7' ? 7 : n && /^3/.test(n) ? 3 : 1;
  }
  return 3;
};

function Step({ k, ui, onRestart }: { k: string; ui: Ui; onRestart: () => void }) {
  const au = useAudio();
  if (k === 'prep')
    return (
      <>
        <div className="stepk">Before you begin</div>
        <h2>Prepare your heart</h2>
        <ul className="prep">
          <li><b>Intention and certainty.</b> Healing is from Allah alone. The words are a means; your trust in Him is what matters.</li>
          <li><b>Purity.</b> Make wudu if you can, and sit somewhere clean and quiet.</li>
          <li><b>Begin with refuge.</b> Say <i>aʿūdhu billāhi minash-shayṭānir-rajīm</i>.</li>
          <li><b>Recite clearly and slowly,</b> understanding what you say. Blowing lightly (nafth, a breath with a little moisture) over yourself or into your palms after reciting is from the Sunnah (Bukhari 5735).</li>
          <li><b>Recite over water if you wish</b> and drink from it or wash with it, which many scholars permit.</li>
        </ul>
        <p className="tip">Counts: no fixed number is required for the verses. Three is common and is used here as a guide. Where a hadith gives a number, the player uses it.</p>
      </>
    );
  if (k === 'close')
    return (
      <>
        <div className="stepk">Finishing</div>
        <h2>Close with supplication</h2>
        <p>Raise your hands and ask Allah in your own words, in any language. Ask for healing for yourself and for every Muslim who is ill. Times when supplication is answered include the last third of the night, between the adhan and iqamah, and while prostrating.</p>
        <p className="tip">Keep going daily. Ruqya is not a one-time event. Pair it with your five prayers, the <a href="#adhkar">daily adhkar</a>, charity, seeking forgiveness, and your doctor's care.</p>
        <button className="ghost" onClick={onRestart}>Start again</button>
      </>
    );
  if (k.startsWith('d:')) {
    const d = DM[k.slice(2)];
    return (
      <>
        <div className="stepk">Supplication · {d.src}</div>
        <h2>{d.t}</h2>
        <div className="verse">
          <Ar t={d.ar} size={ui.a} />
          {ui.tr && <p className="tr">{d.tr}</p>}
          {ui.en && <p className="en">{d.en}</p>}
        </div>
        {d.note && <p className="tip">{d.note}</p>}
      </>
    );
  }
  const p = P[k];
  const rng = p.from === p.to ? String(p.from) : `${p.from}–${p.to}`;
  const key = 'ses' + k;
  const on = au.key === key && au.playing;
  return (
    <>
      <div className="stepk">
        <span>{p.name} · {p.s}:{rng}</span>
        <button className="chip play" aria-pressed={on} onClick={() => playVerses(key, p.v.map((v) => ({ s: p.s, v: v.n })))}>
          <Icon n={on ? 'pause' : 'play'} size={16} /> {on ? 'Pause' : 'Listen'}
        </button>
      </div>
      <h2>{p.name} <span className="mute">({p.mean})</span></h2>
      {SITE.NOTE[k] && <p className="tip">{SITE.NOTE[k]}</p>}
      {p.v.map((v, j) => (
        <div className={`verse ${au.key === key && au.i === j && au.playing ? 'now' : ''}`} key={v.n}>
          <Ar t={withNum(v.ar, v.n)} size={ui.a} />
          {ui.tr && <p className="tr">{v.tr}</p>}
          {ui.en && <p className="en"><span className="vn">{v.n}</span> {v.en}</p>}
        </div>
      ))}
      <a className="small" href={`https://quran.com/${p.s}/${rng.replace('–', '-')}`} target="_blank" rel="noopener">Open on Quran.com ↗</a>
    </>
  );
}

export default function Player({ page = false }: { page?: boolean }) {
  const [st, setSt] = useStored<St>('player', { s: 'core', i: 0, c: {} });
  const [ui, setUi] = useStored<Ui>('ui', { tr: true, en: true, a: 30 });
  const box = useRef<HTMLDivElement>(null);
  const cur: St = S[st.s] ? st : { s: 'core', i: 0, c: {} };
  const ses = S[cur.s];
  const i = Math.max(0, Math.min(cur.i, ses.k.length - 1));
  const k = ses.k[i];
  const t = target(k), c = cur.c[cur.s + i] || 0;
  const move = (n: number) => {
    setSt({ ...cur, i: n });
    box.current?.scrollTo({ top: 0 });
  };
  const next = () => {
    if (i < ses.k.length - 1) move(i + 1);
    else {
      toast('Session complete. May Allah heal you');
      sessionDone(cur.s);
      setSt({ s: cur.s, i: 0, c: {} });
    }
  };
  let x0: number | null = null, y0 = 0;
  const full = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.getElementById('player')!.requestFullscreen();
    } catch { toast("Full screen isn't available here"); }
  };
  return (
    <div className={`player ${page ? 'page' : ''}`} id="player" aria-label="Guided ruqya session">
      <div className="ph">
        {page && <button className="iconBtn" aria-label="Close the session" onClick={() => go('home')}><Icon n="close" size={20} /></button>}
        <label className="sr" htmlFor="sess">Session</label>
        <select id="sess" value={cur.s} onChange={(e) => setSt({ s: e.target.value, i: 0, c: {} })}>
          {Object.entries(S).map(([key, v]) => <option key={key} value={key}>{v.n}</option>)}
        </select>
        <div className="tog">
          <button aria-pressed={ui.tr} onClick={() => setUi({ ...ui, tr: !ui.tr })}>Transliteration</button>
          <button aria-pressed={ui.en} onClick={() => setUi({ ...ui, en: !ui.en })}>Meaning</button>
          <button aria-label="Smaller Arabic" onClick={() => setUi({ ...ui, a: Math.max(22, ui.a - 3) })}>A−</button>
          <button aria-label="Larger Arabic" onClick={() => setUi({ ...ui, a: Math.min(48, ui.a + 3) })}>A+</button>
          <button aria-label="Full screen" onClick={full}><Icon n="expand" size={18} /></button>
        </div>
      </div>
      <div className="bar"><i style={{ width: (i / (ses.k.length - 1)) * 100 + '%' }} /></div>
      <div
        className="pb"
        ref={box}
        tabIndex={0}
        aria-live="polite"
        key={cur.s + i}
        onTouchStart={(e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }}
        onTouchEnd={(e) => {
          if (x0 === null) return;
          const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
          x0 = null;
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            if (dx < 0 && i < ses.k.length - 1) move(i + 1);
            else if (dx > 0 && i > 0) move(i - 1);
          }
        }}
      >
        <Step k={k} ui={ui} onRestart={() => setSt({ s: cur.s, i: 0, c: {} })} />
      </div>
      <div className="pf">
        <div className="count">
          {t ? (
            <>
              <button
                className={`cnt ${c >= t ? 'done' : ''}`}
                onClick={() => {
                  const n = c + 1;
                  setSt({ ...cur, c: { ...cur.c, [cur.s + i]: n } });
                  tapFeel(n === t);
                  if (n === t) toast('Done. Tap Next when ready');
                }}
              >
                Recited {Math.min(c, t)}/{t}
              </button>
              <span className="dots">{Array.from({ length: t }, (_, j) => <i key={j} className={j < c ? 'on' : ''} />)}</span>
            </>
          ) : (
            <span className="small">Step {i + 1} of {ses.k.length}</span>
          )}
        </div>
        <button className="ghost" disabled={i === 0} onClick={() => move(i - 1)}>Back</button>
        <button className="btn" onClick={next}>{i === ses.k.length - 1 ? 'Done' : 'Next'}</button>
      </div>
      <p className="phint">Swipe or use the buttons. <button className="link" onClick={() => go('finder')}>Not sure which session? Take the finder</button></p>
    </div>
  );
}
