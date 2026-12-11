import { createContext, useContext, useState, useCallback } from 'react';
import { Check, AlertTriangle, Info } from 'lucide-react';
import { useSettings } from './useSettings';
import { tap } from '../utils/feedback';

const Ctx = createContext(() => {});
const ICONS = { ok: Check, error: AlertTriangle, info: Info };

export function ToastProvider({ children }) {
  const { s } = useSettings();
  const [list, setList] = useState([]);
  const toast = useCallback((msg, o = {}) => {
    const id = Math.random().toString(36).slice(2);
    const dur = o.duration || 2200;
    setList((l) => [...l.slice(-2), { id, msg, type: o.type || 'ok', out: false }]);
    setTimeout(() => setList((l) => l.map((x) => (x.id === id ? { ...x, out: true } : x))), dur);
    setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), dur + 240);
    tap(o.type === 'error' ? 'err' : 'ok');
  }, []);
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className={'toasts ' + s.toastPos} aria-live="polite">
        {list.map((t) => {
          const I = ICONS[t.type] || Check;
          return (
            <div key={t.id} className={'toast ' + t.type + (t.out ? ' out' : '')}>
              <I size={16} />
              <span>{t.msg}</span>
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);
