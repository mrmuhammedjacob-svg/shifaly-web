import { useEffect, useRef, useState, type ReactNode } from 'react';
import { arabicDisplay } from '../lib/text';

const P: Record<string, string> = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  quran: 'M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zm0 0v14',
  sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  beads: 'M12 3a2 2 0 1 0 0 .1M6 6a2 2 0 1 0 0 .1M18 6a2 2 0 1 0 0 .1M4 12a2 2 0 1 0 0 .1M20 12a2 2 0 1 0 0 .1M7 18a2 2 0 1 0 0 .1M17 18a2 2 0 1 0 0 .1M12 15v6',
  cal: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4',
  hands: 'M8 21v-6L5 11V5l3 3M16 21v-6l3-4V5l-3 3M8 8l2 4M16 8l-2 4',
  leaf: 'M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19l8-8',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 1 0 0-6M19 15c2 .7 3 2.5 3 5',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  chat: 'M4 5h16v11H8l-4 4z',
  star: 'M12 3l2.6 6 6.4.5-4.9 4.2 1.5 6.3L12 16.7 6.4 20l1.5-6.3L3 9.5 9.4 9z',
  play: 'M7 4l13 8-13 8z',
  pause: 'M7 4h3v16H7zM14 4h3v16h-3z',
  mark: 'M6 3h12v18l-6-4-6 4z',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  close: 'M5 5l14 14M19 5L5 19',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  up: 'M5 15l7-7 7 7',
  moon: 'M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z',
  check: 'M5 12l5 5L20 7',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  pen: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  phone: 'M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
};
export function Icon({ n, size = 22 }: { n: string; size?: number }) {
  return (
    <svg className="ic" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={P[n] || ''} />
    </svg>
  );
}

/** Arabic in the right font: the Hafs font for anything with Quran marks, Amiri otherwise. */
export function Ar({ t, size, className = '' }: { t: string; size?: number; className?: string }) {
  if (!t) return null;
  // Hafs for everything, as in the mushaf. Its Arabic comma is drawn badly, so commas alone are set in Amiri.
  const parts = arabicDisplay(t).split('،');
  return (
    <div className={`ar q ${className}`} lang="ar" dir="rtl" style={size ? { fontSize: size } : undefined}>
      {parts.map((p, i) => (i ? [<span key={i} className="cm">،</span>, p] : p))}
    </div>
  );
}

/** Fades a block in once as it comes into view. Content is visible without JavaScript or with reduced motion. */
export function Reveal({ children, className = '', as: Tag = 'div', id }: { children: ReactNode; className?: string; as?: 'div' | 'section'; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return setShown(true);
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (setShown(true), io.disconnect())),
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} id={id} className={`reveal ${shown ? 'in' : ''} ${className}`}>
      {children}
    </Tag>
  );
}

export function Head({ title, sub, kick }: { title: string; sub?: ReactNode; kick?: string }) {
  return (
    <header className="vhead">
      {kick && <p className="kick">{kick}</p>}
      <h1>{title}</h1>
      {sub && <p className="sub">{sub}</p>}
    </header>
  );
}

export function Ring({ pct, size = 64, stroke = 6, children }: { pct: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} className="r0" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} className="r1" strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={c - c * Math.min(1, Math.max(0, pct))} />
      </svg>
      <span>{children}</span>
    </div>
  );
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="tablist" aria-label={label}>
      {options.map(([v, t]) => (
        <button key={v} role="tab" aria-selected={v === value} onClick={() => onChange(v)}>
          {t}
        </button>
      ))}
    </div>
  );
}
