import { load, save } from './storage';
const emit = () => window.dispatchEvent(new Event('bhx:data'));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const p2 = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());

export const getHistory = () => load('history', []);
export function addHistory(e) {
  const h = getHistory(), l = h[0];
  if (l && l.input === e.input && l.mode === e.mode && l.format === e.format) return l;
  const it = { id: uid(), ts: Date.now(), ...e };
  save('history', [it, ...h].slice(0, 500));
  emit();
  return it;
}
export const removeHistory = (id) => { save('history', getHistory().filter((x) => x.id !== id)); emit(); };
export const clearHistory = () => { save('history', []); emit(); };

export const getFavorites = () => load('favorites', []);
export function toggleFavorite(e) {
  const f = getFavorites();
  const i = f.findIndex((x) => x.input === e.input && x.mode === e.mode && x.format === e.format);
  if (i >= 0) { f.splice(i, 1); save('favorites', f); emit(); return false; }
  save('favorites', [{ id: uid(), ts: Date.now(), pinned: false, ...e }, ...f].slice(0, 300));
  emit();
  return true;
}
export const patchFavorite = (id, p) => { save('favorites', getFavorites().map((x) => (x.id === id ? { ...x, ...p } : x))); emit(); };
export const removeFavorite = (id) => { save('favorites', getFavorites().filter((x) => x.id !== id)); emit(); };

export const DEFAULT_PRESETS = [
  { id: 'p1', name: 'Classic binary', o: { format: 'binary', width: 8, group: 8, sep: 'space', prefix: false, upper: false, little: false } },
  { id: 'p2', name: 'Nibble binary', o: { format: 'binary', width: 8, group: 4, sep: 'space', prefix: false, upper: false, little: false } },
  { id: 'p3', name: 'Hex dump upper', o: { format: 'hex', width: 8, sep: 'space', prefix: false, upper: true, little: false } },
  { id: 'p4', name: 'C style hex', o: { format: 'hex', width: 8, sep: 'comma', prefix: true, upper: false, little: false } },
  { id: 'p5', name: 'Decimal list', o: { format: 'decimal', width: 8, sep: 'comma', prefix: false, upper: false, little: false } },
  { id: 'p6', name: '16-bit words LE', o: { format: 'hex', width: 16, little: true, sep: 'space', prefix: false, upper: true } },
];
export const getPresets = () => load('presets', DEFAULT_PRESETS);
export const savePresets = (l) => { save('presets', l); emit(); };
export const addPreset = (p) => savePresets([...getPresets(), { id: uid(), ...p }]);

export const getStats = () => load('stats', { total: 0, chars: 0, bytes: 0, byFormat: {}, byMode: {}, byDay: {}, first: 0 });
export function recordUse({ mode, format, chars, bytes }) {
  const s = getStats();
  s.total++; s.chars += chars; s.bytes += bytes;
  s.byFormat[format] = (s.byFormat[format] || 0) + 1;
  s.byMode[mode] = (s.byMode[mode] || 0) + 1;
  const d = dayKey();
  s.byDay[d] = (s.byDay[d] || 0) + 1;
  s.first = s.first || Date.now();
  save('stats', s);
  emit();
}
