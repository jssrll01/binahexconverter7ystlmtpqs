import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import Button from './Button';

export default function Modal({ open, onClose, title, children, footer }) {
  const [mounted, setMounted] = useState(open), [out, setOut] = useState(false);
  useEffect(() => {
    if (open) { setMounted(true); setOut(false); return; }
    if (mounted) {
      setOut(true);
      const t = setTimeout(() => setMounted(false), 240);
      return () => clearTimeout(t);
    }
  }, [open]);
  useEffect(() => {
    document.body.classList.toggle('lock', mounted);
    return () => document.body.classList.remove('lock');
  }, [mounted]);
  useEffect(() => {
    if (!open) return;
    const f = (e) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, [open, onClose]);
  if (!mounted) return null;
  return createPortal(
    <div className={'mo-back' + (out ? ' out' : '')} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="mo" role="dialog" aria-modal="true" aria-label={title}>
        <div className="mo-h">
          <h3>{title}</h3>
          <Button variant="ghost" iconOnly icon={X} label="Close" onClick={onClose} />
        </div>
        <div className="mo-b">{children}</div>
        {footer && <div className="mo-f">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
