import { useRef } from 'react';
import { tap } from '../utils/feedback';

export default function Button({ variant = '', icon: Icon, iconOnly, children, onClick, className = '', label, size = '', ...p }) {
  const ref = useRef(null);
  const click = (e) => {
    const b = ref.current;
    if (b && !p.disabled) {
      const r = b.getBoundingClientRect();
      const d = Math.max(r.width, r.height) * 1.2;
      const x = (e.clientX || r.left + r.width / 2) - r.left - d / 2;
      const y = (e.clientY || r.top + r.height / 2) - r.top - d / 2;
      const sp = document.createElement('span');
      sp.className = 'ripple';
      sp.style.cssText = `width:${d}px;height:${d}px;left:${x}px;top:${y}px`;
      b.appendChild(sp);
      sp.addEventListener('animationend', () => sp.remove());
      tap();
    }
    onClick && onClick(e);
  };
  const cls = ['btn', variant && 'btn-' + variant, size && 'btn-' + size, iconOnly && 'btn-icon', className].filter(Boolean).join(' ');
  return (
    <button ref={ref} type="button" className={cls} aria-label={label} title={label} onClick={click} {...p}>
      {Icon && <Icon size={18} strokeWidth={2} />}
      {children}
    </button>
  );
}
