import { useState } from 'react';
// Same storage key as the public website, so both share one theme choice.
export default function Theme() {
  const [t, setT] = useState(document.documentElement.dataset.theme || 'dark');
  const flip = () => { const n = t === 'light' ? 'dark' : 'light'; document.documentElement.dataset.theme = n; try { localStorage.setItem('snb-theme', n); } catch {} setT(n); };
  return <button type="button" className="tg" onClick={flip} aria-label={t === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}>{t === 'light' ? '☾' : '☀'}</button>;
}
