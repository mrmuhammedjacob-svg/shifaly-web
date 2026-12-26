import { useEffect, useState } from 'react';
import { SITE, RECITERS } from '../data';
import { useStored, getStored, setStored, BACKUP_KEYS } from '../lib/store';
import { streaks, copy, toast, getStats, type Log, type Stats, type Prog } from '../lib/app';
import { stopAudio } from '../lib/audio';
import { Head, Icon, Seg } from '../components/ui';

export function earned(stats: Stats, log: Log, prog: Prog) {
  const s = streaks(log);
  const pd = prog ? Object.keys(prog.done).length : 0;
  const need = prog ? SITE.PROGS.find((p) => p.id === prog.id)?.d || 1e9 : 1e9;
  const tests = [stats.ses >= 1, stats.m >= 1, stats.e >= 1, stats.s >= 1, stats.n >= 1, s.best >= 3, s.best >= 7, s.best >= 40, stats.ses >= 10, (stats.tas || 0) >= 1000, pd >= 7, pd >= need];
  return SITE.BG.filter((_, i) => tests[i]).map((b) => b[0]);
}

/** Watches progress and announces a new badge. */
export function useBadges() {
  const [stats] = useStored<Stats>('stats', getStats());
  const [log] = useStored<Log>('log', {});
  const [prog] = useStored<Prog>('prog', null);
  const [had, setHad] = useStored<string[]>('badges', []);
  useEffect(() => {
    const got = earned(stats, log, prog);
    const nw = got.filter((g) => !had.includes(g));
    if (nw.length) { toast('Badge earned: ' + nw[0]); setHad([...new Set([...had, ...got])]); }
  }, [stats, log, prog]); // eslint-disable-line
}

export default function Progress() {
  const [had] = useStored<string[]>('badges', []);
  const [stats] = useStored<Stats>('stats', getStats());
  const [log] = useStored<Log>('log', {});
  const [theme, setTheme] = useStored<'auto' | 'light' | 'dark'>('theme', 'auto');
  const [rec, setRec] = useStored<string>('audio', RECITERS[0][0]);
  const [code, setCode] = useState('');
  const s = streaks(log);
  return (
    <section className="band">
      <div className="wrap">
        <Head kick="Your journey" title="Progress and settings" sub="Badges for steady effort, kept privately on this device. There is no account and nothing is sent anywhere." />
        <div className="stats">
          <div className="card"><b>{s.cur}</b><small>day streak</small></div>
          <div className="card"><b>{s.best}</b><small>best streak</small></div>
          <div className="card"><b>{stats.ses || 0}</b><small>ruqya sessions</small></div>
          <div className="card"><b>{(stats.tas || 0).toLocaleString()}</b><small>tasbih counted</small></div>
        </div>
        <div className="badges">
          {SITE.BG.map(([t, d]) => {
            const on = had.includes(t);
            return (
              <div key={t} className={`badge ${on ? 'on' : ''}`}>
                <span className="bi"><Icon n="star" size={26} /></span>
                <b>{t}</b><small>{d}</small>
              </div>
            );
          })}
        </div>
        <div className="cols mt">
          <div className="card">
            <h3>Settings</h3>
            <p className="small">Appearance</p>
            <Seg label="Appearance" value={theme} onChange={setTheme} options={[['auto', 'Match device'], ['light', 'Light'], ['dark', 'Dark']]} />
            <label className="field mt">Reciter for listening
              <select value={rec} onChange={(e) => { stopAudio(); setRec(e.target.value); }}>{RECITERS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
            </label>
          </div>
          <div className="card">
            <h3>Back up or move your progress</h3>
            <p className="small">Copy your backup code and keep it somewhere safe, then paste it on another device or browser to restore.</p>
            <div className="row">
              <button className="btn" onClick={async () => {
                const o: Record<string, unknown> = {};
                BACKUP_KEYS.forEach((k) => (o[k] = getStored(k, null)));
                const c = btoa(unescape(encodeURIComponent(JSON.stringify(o))));
                if (!(await copy(c, 'Backup code copied'))) setCode(c);
              }}>Copy backup code</button>
            </div>
            <label className="sr" htmlFor="bkIn">Backup code</label>
            <textarea id="bkIn" rows={3} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Paste a backup code here" />
            <button className="ghost" onClick={() => {
              try {
                const o = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
                if (!o || typeof o !== 'object') throw 0;
                BACKUP_KEYS.forEach((k) => o[k] != null && setStored(k, o[k]));
                toast('Progress restored');
                setCode('');
              } catch { toast("That code didn't work. Check it was copied in full"); }
            }}>Restore</button>
          </div>
        </div>
      </div>
    </section>
  );
}
