const enc = new TextEncoder();
export const bytesOf = (t) => enc.encode(t);
const DIG = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/i };
export function parseBig(s, radix) {
  const t = String(s).trim().replace(/^0[bxo]/i, '').replace(/[\s_,]/g, '');
  if (!t) return null;
  if (!DIG[radix].test(t)) throw new Error('Invalid digit for base ' + radix + '.');
  let v = 0n;
  const R = BigInt(radix);
  for (const c of t) v = v * R + BigInt(parseInt(c, radix));
  return v;
}
export const groupStr = (s, n) => s.replace(new RegExp('\\B(?=(.{' + n + '})+$)', 'g'), ' ');
export function checks(text) {
  const b = bytesOf(text);
  let ones = 0, sum = 0, x = 0, c = 0xffffffff;
  for (const v of b) {
    let k = v;
    while (k) { ones += k & 1; k >>= 1; }
    sum = (sum + v) & 255;
    x ^= v;
    c ^= v;
    for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  const crc = ((c ^ 0xffffffff) >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return { bytes: b.length, ones, even: ones % 2, odd: 1 - (ones % 2), sum, xor: x, crc };
}
export function parseHexBytes(s) {
  const t = s.replace(/0x/gi, '').replace(/[\s,]+/g, '');
  if (/[^0-9a-f]/i.test(t)) throw new Error('Hex input has invalid characters.');
  if (t.length % 2) throw new Error('Hex needs an even number of digits.');
  return Uint8Array.from(t.match(/../g) || [], (h) => parseInt(h, 16));
}
export const xorBytes = (bytes, key) => {
  const k = bytesOf(key);
  return k.length ? Array.from(bytes, (v, i) => v ^ k[i % k.length]) : [];
};
export const hexOf = (arr) => Array.from(arr, (v) => v.toString(16).toUpperCase().padStart(2, '0')).join(' ');
export function bitop(op, a, b, w) {
  const M = w >= 32 ? 0xffffffff : 2 ** w - 1;
  const r = { and: a & b, or: a | b, xor: a ^ b, not: ~a, shl: a << b, shr: a >>> b }[op];
  return (r & M) >>> 0;
}
export function diffWords(a, b) {
  const A = a.split(/\s+/).filter(Boolean).slice(0, 800), B = b.split(/\s+/).filter(Boolean).slice(0, 800);
  const n = A.length, m = B.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { out.push({ t: A[i], k: 'eq' }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ t: A[i++], k: 'del' });
    else out.push({ t: B[j++], k: 'add' });
  }
  while (i < n) out.push({ t: A[i++], k: 'del' });
  while (j < m) out.push({ t: B[j++], k: 'add' });
  return out;
}
export function parseColor(s) {
  const t = s.trim().toLowerCase();
  let m = t.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  m = t.match(/^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/);
  if (m) { const v = m.slice(1, 4).map(Number); if (v.every((x) => x <= 255)) return v; }
  return null;
}
export function toHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  return [h, Math.round(s * 100), Math.round(l * 100)];
}
