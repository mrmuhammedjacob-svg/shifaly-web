import { SITE } from '../data';
import { useStored } from '../lib/store';
import { go, startSession } from '../lib/app';
import { Icon } from '../components/ui';

type St = { s: string; i: number; c: Record<string, number> };
const ABOUT: Record<string, string> = {
  core: 'Al-Fatihah, Ayat al-Kursi, the end of al-Baqarah, the three Quls and two healing duas.',
  eye: 'Verses and duas against the evil eye and envy.',
  sihr: 'The verses on magic, with al-Fatihah, Ayat al-Kursi and the Quls.',
  heal: 'The six verses of healing and the duas for pain.',
  calm: 'Duas for distress, worry and whispering doubts.',
  full: 'The complete ruqya collection, for when you have time.',
};

/** The home page's session chooser. Choosing one opens it as its own full page. */
export default function Sessions() {
  const [st] = useStored<St>('player', { s: 'core', i: 0, c: {} });
  const cur = SITE.S[st.s];
  return (
    <div className="chooser" aria-label="Choose a ruqya session">
      <div className="chHead">
        <h2>Start a ruqya session</h2>
        <p>Recite along one passage at a time, with a counter, meaning and recitation.</p>
      </div>
      {cur && st.i > 0 && (
        <button className="resume" onClick={() => go('session')}>
          <span className="rIcon"><Icon n="play" size={18} /></span>
          <span><b>Continue: {cur.n.split(' · ')[0]}</b><small>Step {st.i + 1} of {cur.k.length}</small></span>
          <Icon n="right" size={18} />
        </button>
      )}
      <div className="chList">
        {Object.entries(SITE.S).map(([k, v]) => {
          const [name, time] = v.n.split(' · ');
          return (
            <button key={k} className="chItem" onClick={() => startSession(k)}>
              <span className="chMin">{(time || '').replace('about ', '')}</span>
              <span className="chTxt"><b>{name}</b><small>{ABOUT[k]}</small></span>
              <Icon n="right" size={18} />
            </button>
          );
        })}
      </div>
      <button className="link" onClick={() => go('finder')}>Not sure which one? Take the ruqya finder</button>
    </div>
  );
}
