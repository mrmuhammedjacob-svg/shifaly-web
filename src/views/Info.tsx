import { useState } from 'react';
import { SITE, DUAS, P, CONTACT, sn } from '../data';
import { copy, go } from '../lib/app';
import { Head, Icon, Reveal } from '../components/ui';

export function Family() {
  return (
    <section className="band">
      <div className="wrap narrow">
        <Head kick="Reading over others" title="Ruqya for a family member" sub="How to read over a child, parent or spouse, following what the Prophet ﷺ did. Nine steps, gently and with dignity." />
        <ol className="steps">
          {SITE.FAM.map(([t, b], i) => (
            <Reveal key={i} className="step"><li><span className="sn">{i + 1}</span><div><h3>{t}</h3><p>{b}</p></div></li></Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Safe() {
  const [ch, setCh] = useState<Record<string, boolean>>({});
  const b = Object.keys(ch).filter((k) => ch[k] && k[0] === 'b').length;
  const g = Object.keys(ch).filter((k) => ch[k] && k[0] === 'g').length;
  const list = (a: string[], p: string) => a.map((t, i) => (
    <label key={i} className="flag"><input type="checkbox" checked={!!ch[p + i]} onChange={(e) => setCh({ ...ch, [p + i]: e.target.checked })} /><span>{t}</span></label>
  ));
  return (
    <>
      <section className="band">
        <div className="wrap">
          <Head kick="Stay safe" title="Is this practitioner safe?" sub={<>Ruqya is allowed only when it contains no shirk. The Prophet ﷺ said: “There is no harm in ruqya as long as it does not involve shirk” (Muslim 2200). Sadly, many people exploit the vulnerable. Tick what you've seen.</>} />
          <div className="cols">
            <div className="card good"><h3>Signs of sound ruqya</h3>{list(SITE.GOOD, 'g')}</div>
            <div className="card bad"><h3>Red flags: walk away</h3>{list(SITE.BAD, 'b')}</div>
          </div>
          <div className={`verdict ${b ? 'r' : g ? 'g' : ''}`} aria-live="polite">
            {b ? (
              <><b>Walk away: {b} red flag{b > 1 ? 's' : ''}</b>Any one of these is enough. Amulets and fortune-telling are shirk: “Whoever hangs an amulet has committed shirk” (Ahmad 17422), and “whoever goes to a fortune-teller and asks him about something, his prayer is not accepted for forty nights” (Muslim 2230). You can do ruqya yourself, with the guided sessions.</>
            ) : g ? (
              <><b>{g >= 5 ? 'Signs look sound' : 'So far so good'}</b>{g >= 5 ? "This looks like sound ruqya. Still keep your own daily recitation and your doctor's care." : 'Keep watching. Sound ruqya shows most of the signs on the left and none on the right.'}</>
            ) : (
              <><b>Tick what you've seen</b>The verdict updates as you go.</>
            )}
          </div>
        </div>
      </section>
      <section className="band deep" id="health">
        <div className="wrap healthGrid">
          <div>
            <h2>Ruqya and medicine go together</h2>
            <p>“Allah has not sent down a disease except that He has also sent down its cure” (Bukhari 5678). Seeking treatment is part of trusting Allah, not a lack of faith. Many signs people link to the evil eye or jinn, like fatigue, low mood, panic, voices, fits or sleep problems, can also have medical causes that need proper care.</p>
            <ul>
              <li>Keep taking prescribed medication. Never stop it because someone told you to.</li>
              <li>See a doctor for any new, severe or lasting symptom, and tell them what you're experiencing.</li>
              <li>A Muslim therapist or counsellor can support you in a way that respects your faith.</li>
            </ul>
          </div>
          <div className="card danger">
            <h3>If you are in danger right now</h3>
            <p>If you are thinking about harming yourself or someone else, or someone is hurting you, contact emergency services now.</p>
            <p><b>US and Canada:</b> 911, or call or text 988<br /><b>UK:</b> 999, or Samaritans on 116 123<br /><b>EU:</b> 112<br /><b>Elsewhere:</b> your local emergency number</p>
          </div>
        </div>
      </section>
    </>
  );
}

export function Help() {
  const refs = [...new Map(DUAS.filter((d) => d.u).map((d) => [d.u!, d.src])).entries()];
  return (
    <>
      <section className="band">
        <div className="wrap">
          <Head kick="Get help" title="Need personal advice?" />
          <div className="svc">
            <div>
              <p className="sub">Help is for people who are willing to make the effort themselves. Start your own ruqya first: take the finder, begin a program and keep your daily adhkar. If you still need advice after that, get in touch.</p>
              <button className="btn lg" onClick={() => go('finder')}>Start self-ruqya now</button>
            </div>
            <div className="card contactCard">
              <small>Contact</small>
              <h3>{CONTACT.name}</h3>
              <div className="contact"><Icon n="mail" size={18} /><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><button className="ghost sm" onClick={() => copy(CONTACT.email)}>Copy</button></div>
              <p className="small">If the link doesn't open on your device, copy the address.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="band tint" id="faq">
        <div className="wrap narrow">
          <h2>Common questions</h2>
          <p className="sub">Short answers drawn from the texts. For personal rulings, ask a qualified scholar you trust.</p>
          <div className="faq">{SITE.FAQ.map(([q, a]) => <details key={q}><summary>{q}<Icon n="right" size={18} /></summary><p>{a}</p></details>)}</div>
        </div>
      </section>
      <section className="band" id="sources">
        <div className="wrap">
          <h2>Sources</h2>
          <p className="sub">Quran text: Uthmani script from the Tanzil project. English meaning: Saheeh International. Recitation audio streams from Quran.com's audio host. Hadith references follow the standard sunnah.com numbering. Adhkar and supplication wording comes from the Shifaly app 1.0.6, checked against the Morning Evening Adhkar dataset by Kazi Shariar (CC BY 4.0), from Hisn al-Muslim.</p>
          <ul className="srcs">
            {refs.map(([u, s]) => <li key={u}><a href={sn(u)} target="_blank" rel="noopener">{s}</a></li>)}
            {SITE.ORD.map((k) => { const p = P[k]; if (!p) return null; const r = p.from === p.to ? String(p.from) : `${p.from}-${p.to}`; return <li key={k}><a href={`https://quran.com/${p.s}/${r}`} target="_blank" rel="noopener">Quran {p.s}:{r.replace('-', '–')}, {p.name}</a></li>; })}
          </ul>
        </div>
      </section>
    </>
  );
}
