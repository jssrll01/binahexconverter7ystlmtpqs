import { useEffect, useRef } from 'react';
export default function useShortcuts(map) {
  const ref = useRef(map);
  ref.current = map;
  useEffect(() => {
    const f = (e) => {
      const c = e.code.replace(/^(Key|Digit)/, '').toLowerCase();
      const k = (e.ctrlKey || e.metaKey ? 'ctrl+' : '') + (e.altKey ? 'alt+' : '') + (e.shiftKey ? 'shift+' : '') + c;
      const fn = ref.current[k];
      if (fn) { e.preventDefault(); fn(e); }
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, []);
}
