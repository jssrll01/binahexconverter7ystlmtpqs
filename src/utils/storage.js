const P = 'bhx:';
export const load = (k, d) => {
  try { const v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch { return d; }
};
export const save = (k, v) => {
  try { localStorage.setItem(P + k, JSON.stringify(v)); return true; } catch { return false; }
};
export const remove = (k) => { try { localStorage.removeItem(P + k); } catch {} };
export const keys = () => {
  try { return Object.keys(localStorage).filter((k) => k.startsWith(P)).map((k) => k.slice(P.length)); } catch { return []; }
};
export const clearAll = () => keys().forEach(remove);
