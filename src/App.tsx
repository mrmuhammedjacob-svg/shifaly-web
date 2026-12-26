import { useEffect, useState, lazy, Suspense } from 'react';
import { setToaster, go } from './lib/app';
import { useStored } from './lib/store';
import { Icon } from './components/ui';
import Home from './views/Home';
import Player from './views/Player';
import Adhkar from './views/Adhkar';
import Duas from './views/Duas';
import Programs from './views/Programs';
import Grow from './views/Grow';
import Progress, { useBadges } from './views/Progress';
import { Family, Safe, Help } from './views/Info';

const Quran = lazy(() => import('./views/Quran'));

type View = 'session' | 'home' | 'quran' | 'adhkar' | 'duas' | 'programs' | 'grow' | 'family' | 'safe' | 'help' | 'progress';
const ALIAS: Record<string, View> = {
  '': 'home', home: 'home', recite: 'session', finder: 'home', session: 'session',
  quran: 'quran', reflect: 'quran',
  adhkar: 'adhkar', fortress: 'adhkar', tasbih: 'adhkar',
  duas: 'duas', programs: 'programs', grow: 'grow', habits: 'grow', family: 'family',
  safe: 'safe', health: 'safe', help: 'help', faq: 'help', sources: 'help', progress: 'progress',
};
const NAV: [View, string, string][] = [
  ['home', 'Home', 'home'], ['quran', 'Quran', 'quran'], ['adhkar', 'Adhkar', 'sun'], ['duas', 'Duas', 'hands'],
  ['programs', 'Programs', 'cal'], ['grow', 'Grow', 'leaf'], ['family', 'Family', 'users'], ['safe', 'Stay safe', 'shield'],
  ['help', 'Get help', 'chat'], ['progress', 'Progress', 'star'],
];
const TABS: View[] = ['home', 'quran', 'adhkar', 'duas'];

function parse() {
  const h = decodeURIComponent(location.hash.slice(1));
  const m = h.match(/^quran-(\d{1,3})(?:-(\d{1,3}))?$/);
  if (m && +m[1] >= 1 && +m[1] <= 114) return { view: 'quran' as View, anchor: '', open: [+m[1], m[2] ? +m[2] : 0] as [number, number] };
  const view = ALIAS[h] ?? 'home';
  return { view, anchor: h in ALIAS && ALIAS[h] !== h && h !== 'recite' && h !== '' ? h : '', open: null };
}

export default function App() {
  const [r, setR] = useState(parse);
  const [msg, setMsg] = useState<{ t: string; id: number } | null>(null);
  const [more, setMore] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hideBar, setHideBar] = useState(false);
  const [theme] = useStored<'auto' | 'light' | 'dark'>('theme', 'auto');
  useBadges();

  useEffect(() => {
    setToaster((t) => setMsg({ t, id: Date.now() }));
    const on = () => { setR(parse()); setMore(false); };
    addEventListener('hashchange', on);
    let last = scrollY;
    const sc = () => {
      setScrolled(scrollY > 12);
      const d = scrollY - last;
      if (Math.abs(d) > 6) { setHideBar(d > 0 && scrollY > 120); last = scrollY; }
    };
    addEventListener('scroll', sc, { passive: true });
    return () => { removeEventListener('hashchange', on); removeEventListener('scroll', sc); };
  }, []);
  useEffect(() => {
    if (!msg) return;
    const h = setTimeout(() => setMsg(null), 2200);
    return () => clearTimeout(h);
  }, [msg]);
  useEffect(() => {
    if (theme === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    const target = r.anchor && document.getElementById(r.anchor);
    if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    else if (!r.open) scrollTo({ top: 0 });
  }, [r]);

  const v = r.view;
  const page = (() => {
    switch (v) {
      case 'session': return <section className="sessionPage"><div className="wrap"><Player page /></div></section>;
      case 'quran': return <Quran open={r.open} />;
      case 'adhkar': return <Adhkar />;
      case 'duas': return <Duas />;
      case 'programs': return <Programs />;
      case 'grow': return <Grow />;
      case 'family': return <Family />;
      case 'safe': return <Safe />;
      case 'help': return <Help />;
      case 'progress': return <Progress />;
      default: return <Home />;
    }
  })();

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <nav className={`top ${scrolled || v !== 'home' ? 'solid' : ''}`} aria-label="Main">
        <div className="wrap navIn">
          <a className="brand" href="#home"><img src="./mark.png" width="26" height="27" alt="" />Shifaly</a>
          <div className="links">
            {NAV.map(([id, t]) => <a key={id} href={'#' + id} aria-current={v === id ? 'page' : undefined}>{t}</a>)}
          </div>
        </div>
      </nav>
      <main id="main" key={v + (r.open ? r.open[0] : '')} className="view">
        <Suspense fallback={<div className="wrap band"><div className="skel"><i /><i /><i /></div></div>}>{page}</Suspense>
      </main>
      <footer className="foot">
        <div className="wrap">
          <div className="fbrand"><img src="./mark.png" width="34" height="36" alt="" /><b>Shifaly</b><span>Self-help ruqya training</span></div>
          <p><b>Shifaly</b> is self-help ruqya training: an educational guide, not a fatwa service or a medical service. It asks nothing of you. Learn correct recitation from a teacher or a trusted recording, and consult a qualified scholar and your doctor for your own situation.</p>
          <p><b>Not a medical service.</b> This site is for religious learning and worship. It does not diagnose, treat, cure or prevent any medical condition. Always consult a doctor about your health, and never stop or delay treatment because of something here. For personal rulings, ask a qualified scholar. The content has not yet been reviewed by a scholar.</p>
          <p className="dua">May Allah grant you complete healing, a healing that leaves no illness behind.</p>
        </div>
      </footer>

      <nav className={`tabbar ${hideBar || v === 'session' ? 'away' : ''}`} aria-label="Quick">
        {TABS.map((id) => { const n = NAV.find((x) => x[0] === id)!; return <a key={id} href={'#' + id} aria-current={v === id && !more ? 'page' : undefined}><Icon n={n[2]} /><span>{n[1]}</span></a>; })}
        <button aria-expanded={more} onClick={() => setMore(!more)} aria-current={!TABS.includes(v) || more ? 'page' : undefined}><Icon n="more" /><span>More</span></button>
      </nav>
      {more && (
        <div className="sheetBg" onClick={() => setMore(false)}>
          <div className="sheet" role="dialog" aria-label="More pages" onClick={(e) => e.stopPropagation()}>
            <div className="grab" />
            <div className="sheetGrid">
              {NAV.filter(([id]) => !TABS.includes(id)).map(([id, t, ic]) => (
                <a key={id} href={'#' + id} onClick={() => setMore(false)}><span><Icon n={ic} size={24} /></span>{t}</a>
              ))}
              <a href="#tasbih" onClick={() => setMore(false)}><span><Icon n="beads" size={24} /></span>Tasbih</a>
              <a href="#reflect" onClick={() => setMore(false)}><span><Icon n="pen" size={24} /></span>Journal</a>
            </div>
          </div>
        </div>
      )}
      {scrolled && !hideBar && v !== 'session' && <button className="toTop" aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}><Icon n="up" /></button>}
      <div className={`toast ${msg ? 'on' : ''}`} role="status" aria-live="polite">{msg?.t}</div>
      <noscript>Shifaly needs JavaScript to run.</noscript>
    </>
  );
}
export { go };
