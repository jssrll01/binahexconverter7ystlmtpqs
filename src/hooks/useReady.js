import { useState, useEffect } from 'react';
import { useSettings } from './useSettings';
export default function useReady(ms = 180) {
  const { reduced } = useSettings();
  const [r, setR] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setR(true), reduced ? 0 : ms);
    return () => clearTimeout(t);
  }, []);
  return r;
}
