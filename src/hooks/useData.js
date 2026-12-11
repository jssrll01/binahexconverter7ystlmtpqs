import { useState, useEffect } from 'react';
export default function useData(getter) {
  const [v, setV] = useState(getter);
  useEffect(() => {
    const f = () => setV(getter());
    addEventListener('bhx:data', f); addEventListener('storage', f);
    return () => { removeEventListener('bhx:data', f); removeEventListener('storage', f); };
  }, []);
  return v;
}
