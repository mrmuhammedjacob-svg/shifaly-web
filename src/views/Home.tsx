import { SETS, ITEMS, LS, VD, SITE, azKey } from '../data';
import { useStored, today, dayNo } from '../lib/store';
import { greeting, setForNow, streaks, go, type Log } from '../lib/app';
import { Ar, Icon, Reveal, Ring } from '../components/ui';
import { withNum } from '../lib/text';
import Sessions from './Sessions';
import Finder from './Finder';

type Az = { d: string; c: Record<string, number> };
type Qst = { last: [number, number] | null; bm: [number, number][]; goal: number; read: Record<string, Record<string, number>> };

export default function Home() {
  const [log] = useStored<Log>('log', {});
  const [az] = useStored<Az>('az', { d: '', c: {} });
  const [q] = useStored<Qst>('quran', { last: null, bm: [], goal: 10, read: {} });
  const [iman] = useStored<Record<string, string>>('iman', {});
  const sk = setForNow();
  const set = SETS.find((s) => s.k === sk)!;
  const c = az.d === today() ? az.c : {};
  const done = set.ids.filter((id) => (c[azKey(sk, id)] || 0) >= ITEMS[id].n).length;
  const read = Object.keys(q.read?.[today()] || {}).length;
  const s = streaks(log);
  const li = Math.max(0, LS.lessons.findIndex((l) => !iman[l.id]));
  const lesson = LS.lessons[li];
  const i = dayNo() % VD.length;
  const vd = VD[i];
  return (
    <>
      <section className="hero">
        <div className="wrap heroGrid">
          <div className="heroText">
            <img className="heroLogo" src="./logo320.png" alt="Shifaly" width="120" height="130" />
            <p className="kick">Self-help ruqya training</p>
            <h1>Ruqya you can do yourself, step by step</h1>
            <p className="lead">Ruqya is reciting the Quran and the Prophet's ﷺ own supplications for healing and protection. You don't need a middleman, a secret formula or a fee. Pick a session and recite along, one passage at a time. No account, and your progress stays on your device.</p>
            <div className="cta">
              <button className="btn lg" onClick={() => go('finder')}>Take the ruqya finder</button>
              <button className="ghost lg onDark" onClick={() => go('safe')}>Check a practitioner</button>
            </div>
            <figure className="quote">
              <Ar t="وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ" size={26} />
              <figcaption>“And We send down of the Quran that which is healing and mercy for the believers.” Al-Isra 17:82</figcaption>
            </figure>
          </div>
          <Sessions />
        </div>
      </section>

      <section className="band today">
        <div className="wrap">
          <Reveal>
            <h2>{greeting()}</h2>
            <p className="sub">Your day at a glance. Everything here is saved only on this device.</p>
          </Reveal>
          <div className="tiles">
            <Reveal className="tile">
              <button className="tileBtn" onClick={() => go('adhkar')}>
                <Ring pct={done / set.ids.length} size={72}>{Math.round((done / set.ids.length) * 100)}%</Ring>
                <span><small>Now</small><b>{set.t} adhkar</b><em>{done} of {set.ids.length} done</em></span>
              </button>
            </Reveal>
            <Reveal className="tile">
              <button className="tileBtn" onClick={() => go('quran')}>
                <Ring pct={read / (q.goal || 10)} size={72}>{read}</Ring>
                <span><small>Quran today</small><b>{read} of {q.goal || 10} verses</b><em>{q.last ? `Continue at ${q.last[0]}:${q.last[1]}` : 'Start reading'}</em></span>
              </button>
            </Reveal>
            <Reveal className="tile">
              <button className="tileBtn" onClick={() => go('progress')}>
                <span className="streakN">{s.cur}</span>
                <span><small>Day streak</small><b>Best {s.best}</b><em>Keep one good deed going daily</em></span>
              </button>
            </Reveal>
            <Reveal className="tile">
              <button className="tileBtn" onClick={() => go('grow')}>
                <span className="tIcon"><Icon n="leaf" size={30} /></span>
                <span><small>Lesson {li + 1} of {LS.lessons.length}</small><b>{lesson.t}</b><em>{LS.units[lesson.u].t}</em></span>
              </button>
            </Reveal>
          </div>
          <Reveal className="vod">
            <div className="vodText">
              <small>Verse of the day · {vd.name} {vd.s}:{vd.from === vd.to ? vd.from : `${vd.from}–${vd.to}`}</small>
              {vd.v.map((v) => (
                <div key={v.n}>
                  <Ar t={withNum(v.ar, v.n)} size={28} />
                  <p>{v.en}</p>
                </div>
              ))}
            </div>
            <div className="vodQ">
              <h3>Reflect</h3>
              <p>{SITE.RQ[i]}</p>
              <button className="ghost onDark" onClick={() => go('reflect')}>Write in your journal</button>
            </div>
          </Reveal>
        </div>
      </section>
      <Finder />
    </>
  );
}
