import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { DEFAULTS } from '../utils/defaults';
import { load, save } from '../utils/storage';
import { applyTheme, isReduced } from '../utils/theme';
import { fb } from '../utils/feedback';

const Ctx = createContext(null);

export function SettingsProvider({ children }) {
  const [s, setS] = useState(() => ({ ...DEFAULTS, ...load('settings', {}) }));
  const [mq, setMq] = useState(0);
  useEffect(() => {
    applyTheme(s);
    save('settings', s);
    fb.haptics = s.haptics;
    fb.sounds = s.sounds;
  }, [s, mq]);
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const f = () => setMq((x) => x + 1);
    m.addEventListener && m.addEventListener('change', f);
    return () => m.removeEventListener && m.removeEventListener('change', f);
  }, []);
  const set = useCallback((k, v) => setS((p) => ({ ...p, [k]: v })), []);
  const reset = useCallback(() => setS({ ...DEFAULTS, onboarded: true }), []);
  const value = useMemo(() => ({ s, set, reset, reduced: isReduced(s) }), [s, mq, set, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useSettings = () => useContext(Ctx);
