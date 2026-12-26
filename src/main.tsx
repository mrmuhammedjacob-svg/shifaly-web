import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import '@fontsource-variable/outfit';
import '@fontsource/amiri/arabic-400.css';
import '@fontsource/amiri/arabic-700.css';
import './styles.css';
import App from './App';

document.documentElement.classList.add('js-reveal');
(window as unknown as { __shifaly: boolean }).__shifaly = true;
try { sessionStorage.removeItem('shifaly-rescued'); } catch { /* private mode */ }

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Offline install on a hosted copy. Skipped inside previews, frames and the phone app, which bundles everything already.
try {
  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window && !Capacitor.isNativePlatform()) {
    addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
} catch { /* sandboxed */ }
