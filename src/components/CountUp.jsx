import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../hooks/useSettings';
import { fmtNum } from '../utils/format';

export default function CountUp({ value, ms = 600 }) {
  const { s, reduced } = useSettings();
  const [v, setV] = useState(reduced ? value : 0);
  const from = useRef(reduced ? value : 0);
  useEffect(() => {
    if (reduced) { setV(value); from.current = value; return; }
    const a = from.current, b = value;
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      const cur = a + (b - a) * (1 - Math.pow(1 - p, 3));
      from.current = cur;
      setV(cur);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduced]);
  return <span>{fmtNum(v, s.numFmt)}</span>;
}
