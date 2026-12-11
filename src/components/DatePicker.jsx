import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { dayKey } from '../utils/store';
import { tap } from '../utils/feedback';

const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WD = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export default function DatePicker({ value, onChange, label = 'Pick a date', max, end }) {
  const [open, setOpen] = useState(false);
  const base = value ? new Date(value + 'T00:00:00') : new Date();
  const [view, setView] = useState({ y: base.getFullYear(), m: base.getMonth() });
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const f = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', f);
    return () => document.removeEventListener('pointerdown', f);
  }, [open]);
  const lead = (new Date(view.y, view.m, 1).getDay() + 6) % 7;
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const today = dayKey();
  const cells = [...Array(lead).fill(0), ...Array.from({ length: days }, (_, i) => i + 1)];
  const shift = (d) => setView((v) => { const t = new Date(v.y, v.m + d, 1); return { y: t.getFullYear(), m: t.getMonth() }; });
  const pick = (k) => { tap(); onChange(k); setOpen(false); };
  return (
    <div className={'dp' + (end ? ' end' : '')} ref={ref}>
      <div className="row" style={{ gap: 'var(--sp-2)' }}>
        <div className="grow">
          <button type="button" className="sel-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span>{value || label}</span>
            <Calendar size={16} />
          </button>
        </div>
        {value && <button type="button" className="btn btn-icon" aria-label="Clear date" onClick={() => onChange('')}><X size={16} /></button>}
      </div>
      {open && (
        <div className="dp-pop" role="dialog" aria-label={label}>
          <div className="row between" style={{ marginBottom: 'var(--sp-2)' }}>
            <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Previous month" onClick={() => shift(-1)}><ChevronLeft size={16} /></button>
            <b className="mono sm">{MON[view.m]} {view.y}</b>
            <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Next month" onClick={() => shift(1)}><ChevronRight size={16} /></button>
          </div>
          <div className="dp-grid">
            {WD.map((w) => <span key={w}>{w}</span>)}
            {cells.map((d, i) => {
              if (!d) return <span key={'e' + i} />;
              const k = dayKey(new Date(view.y, view.m, d));
              return (
                <button key={k} type="button" className={'dp-d' + (k === today ? ' today' : '')} aria-selected={k === value}
                  disabled={!!max && k > max} onClick={() => pick(k)}>{d}</button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
