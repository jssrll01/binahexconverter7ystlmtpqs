export const fmtNum = (n, style = 'space') => {
  const s = String(Math.round(n));
  if (style === 'none') return s;
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, style === 'comma' ? ',' : '\u202f');
};
export const pad2 = (n) => String(n).padStart(2, '0');
export const timeAgo = (t) => {
  const s = Math.floor((Date.now() - t) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return m + ' min ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' h ago';
  return Math.floor(h / 24) + ' d ago';
};
