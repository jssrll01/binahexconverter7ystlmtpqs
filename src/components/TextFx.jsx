import { useEffect, useState } from 'react';
import { useSettings } from '../hooks/useSettings';

export function Scramble({ text, ms = 700, className }) {
  const { reduced } = useSettings();
  const [v, setV] = useState(reduced ? text : '');
  useEffect(() => {
    if (reduced) { setV(text); return; }
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      const k = Math.floor(p * text.length);
      setV(text.split('').map((ch, i) => (i < k || ch === ' ' ? ch : Math.random() < 0.5 ? '0' : '1')).join(''));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, reduced]);
  return <span className={className}>{v || '\u00a0'}</span>;
}

export function Typed({ text, speed = 40, className }) {
  const { reduced } = useSettings();
  const [n, setN] = useState(reduced ? text.length : 0);
  useEffect(() => {
    if (reduced) { setN(text.length); return; }
    setN(0);
    const t = setInterval(() => setN((x) => { if (x >= text.length) { clearInterval(t); return x; } return x + 1; }), speed);
    return () => clearInterval(t);
  }, [text, reduced]);
  return <span className={className}>{text.slice(0, n)}<span className="caret" /></span>;
}
