import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { tap } from '../utils/feedback';

export default function Select({ value, options, onChange, label }) {
  const [open, setOpen] = useState(false), [up, setUp] = useState(false), [hi, setHi] = useState(0);
  const ref = useRef(null);
  const cur = options.find((o) => o.value === value) || options[0];
  useEffect(() => {
    if (!open) return;
    const f = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', f);
    return () => document.removeEventListener('pointerdown', f);
  }, [open]);
  const toggle = () => {
    if (!open) {
      const r = ref.current.getBoundingClientRect();
      setUp(innerHeight - r.bottom < 260 && r.top > innerHeight - r.bottom);
      setHi(Math.max(0, options.findIndex((o) => o.value === value)));
    }
    setOpen(!open);
  };
  const pick = (o) => { tap(); onChange(o.value); setOpen(false); };
  const key = (e) => {
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) toggle(); else setHi((h) => Math.min(options.length - 1, h + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
    else if ((e.key === 'Enter' || e.key === ' ') && open) { e.preventDefault(); pick(options[hi]); }
  };
  return (
    <div className="sel" ref={ref}>
      <button type="button" className="sel-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={toggle} onKeyDown={key}>
        <span>{cur && cur.label}</span>
        <ChevronDown size={16} className={open ? 'rot' : ''} />
      </button>
      {open && (
        <div className={'sel-list' + (up ? ' up' : '')} role="listbox">
          {options.map((o, i) => (
            <div key={String(o.value)} role="option" aria-selected={o.value === value} className={'sel-opt' + (i === hi ? ' hi' : '')}
              onPointerEnter={() => setHi(i)} onClick={() => pick(o)}>
              {o.label}
              {o.value === value && <Check size={14} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
