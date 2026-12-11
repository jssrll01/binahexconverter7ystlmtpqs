import fs from 'node:fs';
import zlib from 'node:zlib';

const T = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  T[n] = c >>> 0;
}
const crc = (b) => {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (t, d) => {
  const l = Buffer.alloc(4);
  l.writeUInt32BE(d.length);
  const td = Buffer.concat([Buffer.from(t), d]);
  const c = Buffer.alloc(4);
  c.writeUInt32BE(crc(td));
  return Buffer.concat([l, td, c]);
};
function png(w, h, px) {
  const row = w * 4 + 1;
  const raw = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) {
    raw[y * row] = 0;
    px.copy(raw, y * row + 1, y * w * 4, (y + 1) * w * 4);
  }
  const ih = Buffer.alloc(13);
  ih.writeUInt32BE(w, 0);
  ih.writeUInt32BE(h, 4);
  ih[8] = 8;
  ih[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ih),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
const seg = (x, y, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay;
  let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy);
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
};
function glyph(x, y) {
  const t = 0.085, h = 0.23, cx = -0.17;
  if (x >= cx - t / 2 && x <= cx + t / 2 && y >= -h && y <= h) return true;
  if (seg(x, y, cx, -h + t / 2, cx - 0.1, -h + 0.1) <= t / 2) return true;
  if (x >= cx - 0.1 && x <= cx + 0.1 && y >= h - t && y <= h) return true;
  const ox = 0.17, rx = 0.13;
  const a = ((x - ox) / rx) ** 2 + (y / h) ** 2;
  const b = ((x - ox) / (rx - t)) ** 2 + (y / (h - t)) ** 2;
  return a <= 1 && b >= 1;
}
function render(size, mode) {
  const SS = 3, px = Buffer.alloc(size * size * 4);
  const k = mode === 'full' ? 0.8 : 1, r = 0.22;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      let R = 0, G = 0, B = 0, A = 0;
      for (let sj = 0; sj < SS; sj++) {
        for (let si = 0; si < SS; si++) {
          const u = (i + (si + 0.5) / SS) / size;
          const v = (j + (sj + 0.5) / SS) / size;
          if (mode === 'round') {
            const dx = Math.abs(u - 0.5) - (0.5 - r);
            const dy = Math.abs(v - 0.5) - (0.5 - r);
            if (Math.max(dx, 0) ** 2 + Math.max(dy, 0) ** 2 > r * r) continue;
          }
          const t = (u + v) / 2;
          const c = glyph((u - 0.5) / k, (v - 0.5) / k)
            ? [6, 20, 13]
            : [Math.round(111 + (14 - 111) * t), Math.round(240 + (107 - 240) * t), Math.round(168 + (63 - 168) * t)];
          R += c[0]; G += c[1]; B += c[2]; A++;
        }
      }
      const o = (j * size + i) * 4;
      if (A) {
        px[o] = Math.round(R / A);
        px[o + 1] = Math.round(G / A);
        px[o + 2] = Math.round(B / A);
        px[o + 3] = Math.round((255 * A) / (SS * SS));
      }
    }
  }
  return png(size, size, px);
}
fs.mkdirSync('public/icons', { recursive: true });
fs.writeFileSync('public/icons/icon-192.png', render(192, 'round'));
fs.writeFileSync('public/icons/icon-512.png', render(512, 'round'));
fs.writeFileSync('public/icons/maskable-512.png', render(512, 'full'));
fs.writeFileSync('public/icons/apple-touch-icon.png', render(180, 'full'));
fs.writeFileSync('public/icons/favicon-32.png', render(32, 'round'));
console.log('icons written to public/icons');
