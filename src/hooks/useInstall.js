import { useState, useEffect } from 'react';
export default function useInstall() {
  const [ev, setEv] = useState(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const a = (e) => { e.preventDefault(); setEv(e); };
    const b = () => { setDone(true); setEv(null); };
    addEventListener('beforeinstallprompt', a); addEventListener('appinstalled', b);
    return () => { removeEventListener('beforeinstallprompt', a); removeEventListener('appinstalled', b); };
  }, []);
  const install = async () => {
    if (!ev) return;
    ev.prompt();
    try { await ev.userChoice; } catch {}
    setEv(null);
  };
  const installed = done || matchMedia('(display-mode: standalone)').matches;
  return { canInstall: !!ev && !installed, install, installed };
}
