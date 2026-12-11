import { THEMES } from './defaults';
export const isReduced = (s) =>
  !!s.reduceMotion || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const A = hex(a), B = hex(b);
  return A.map((v, i) => Math.round(B[i] + (v - B[i]) * t));
};
export function applyTheme(s) {
  const d = document.documentElement, st = d.style;
  d.dataset.theme = s.theme;
  d.dataset.density = s.density;
  d.dataset.radius = String(s.radius);
  d.dataset.font = s.uiFont;
  d.dataset.motion = isReduced(s) ? 'reduced' : 'full';
  const base = (THEMES.find((t) => t.id === s.theme) || THEMES[0]).color;
  const rgb = mix(base, '#8d969c', (s.accentIntensity || 100) / 100);
  st.setProperty('--accent', '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join(''));
  st.setProperty('--accent-rgb', rgb.join(','));
  st.setProperty('--fs', s.fontSize + 'px');
  st.setProperty('--spd', String(1 / (s.animSpeed || 1)));
}
