import { useRef } from 'react';
export default function Slider({ value, min = 0, max = 100, step = 1, onChange, label, format }) {
  const ref = useRef(null), drag = useRef(false);
  const pct = ((value - min) / (max - min)) * 100;
  const from = (x) => {
    const r = ref.current.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (x - r.left) / r.width));
    let v = Math.round((min + p * (max - min)) / step) * step;
    v = Math.min(max, Math.max(min, +v.toFixed(4)));
    if (v !== value) onChange(v);
  };
  const key = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); onChange(Math.min(max, +(value + step).toFixed(4))); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onChange(Math.max(min, +(value - step).toFixed(4))); }
  };
  return (
    <div className="stack" style={{ gap: 2 }}>
      <div className="row between">
        {label && <span className="sm muted">{label}</span>}
        <span className="sl-val">{format ? format(value) : value}</span>
      </div>
      <div ref={ref} className="sl" role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
        onKeyDown={key}
        onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); from(e.clientX); }}
        onPointerMove={(e) => { if (drag.current) from(e.clientX); }}
        onPointerUp={() => { drag.current = false; }}
        onPointerCancel={() => { drag.current = false; }}>
        <div className="sl-track" />
        <div className="sl-fill" style={{ width: pct + '%' }} />
        <div className="sl-thumb" style={{ left: pct + '%' }} />
      </div>
    </div>
  );
}
