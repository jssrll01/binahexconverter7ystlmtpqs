import { useState, useRef, useCallback } from 'react';
export default function useUndo(initial = '') {
  const [v, setV] = useState(initial);
  const cur = useRef(initial), past = useRef([]), fut = useRef([]), last = useRef(0);
  const set = useCallback((n, coalesce = true) => {
    const c = cur.current;
    if (n === c) return;
    const now = Date.now();
    if (!coalesce || now - last.current > 700 || !past.current.length) {
      past.current.push(c);
      if (past.current.length > 100) past.current.shift();
    }
    last.current = now;
    fut.current = [];
    cur.current = n;
    setV(n);
  }, []);
  const undo = useCallback(() => {
    if (!past.current.length) return;
    fut.current.push(cur.current);
    cur.current = past.current.pop();
    last.current = 0;
    setV(cur.current);
  }, []);
  const redo = useCallback(() => {
    if (!fut.current.length) return;
    past.current.push(cur.current);
    cur.current = fut.current.pop();
    last.current = 0;
    setV(cur.current);
  }, []);
  return { value: v, set, undo, redo, canUndo: past.current.length > 0, canRedo: fut.current.length > 0 };
}
