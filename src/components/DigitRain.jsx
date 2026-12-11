import { useEffect, useRef } from 'react';

export default function DigitRain({ enabled, speed = 5, reduced, tick }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!enabled || !c) return;
    const x = c.getContext('2d');
    const fs = 16;
    let w = 0, h = 0, cols = 0, drops = [], raf = 0, last = 0;
    const color = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#3ddc84';
    let col = color();
    const font = fs + 'px "JetBrains Mono", monospace';
    const size = () => {
      w = c.width = innerWidth; h = c.height = innerHeight;
      cols = Math.ceil(w / fs);
      drops = Array.from({ length: cols }, () => Math.random() * (h / fs));
      if (reduced) {
        x.clearRect(0, 0, w, h);
        x.fillStyle = col; x.font = font; x.globalAlpha = 0.5;
        for (let i = 0; i < 160; i++) x.fillText(Math.random() < 0.5 ? '0' : '1', Math.random() * w, Math.random() * h);
        x.globalAlpha = 1;
      }
    };
    const interval = Math.round(140 - speed * 11);
    const draw = (t) => {
      raf = requestAnimationFrame(draw);
      if (document.hidden || t - last < interval) return;
      last = t;
      x.globalCompositeOperation = 'destination-out';
      x.fillStyle = 'rgba(0,0,0,.09)';
      x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'source-over';
      x.fillStyle = col; x.font = font;
      for (let i = 0; i < cols; i++) {
        if (Math.random() < 0.55) x.fillText(Math.random() < 0.5 ? '0' : '1', i * fs, drops[i] * fs);
        if (drops[i] * fs > h && Math.random() > 0.975) drops[i] = 0;
        drops[i] += 1;
      }
    };
    size();
    if (!reduced) raf = requestAnimationFrame(draw);
    addEventListener('resize', size);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); x.clearRect(0, 0, c.width, c.height); };
  }, [enabled, speed, reduced, tick]);
  if (!enabled) return null;
  return <canvas ref={ref} className="rain" aria-hidden="true" />;
}
