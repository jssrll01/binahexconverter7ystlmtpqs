const enc = new TextEncoder();
export const FORMATS = [
  { id: 'binary', label: 'Binary', short: 'BIN' },
  { id: 'hex', label: 'Hexadecimal', short: 'HEX' },
  { id: 'decimal', label: 'Decimal', short: 'DEC' },
  { id: 'octal', label: 'Octal', short: 'OCT' },
  { id: 'base64', label: 'Base64', short: 'B64' },
];
export const fmtLabel = (id) => (FORMATS.find((f) => f.id === id) || FORMATS[0]).label;
export const SEPS = { space: ' ', comma: ', ', none: '', newline: '\n' };
const RADIX = { binary: 2, hex: 16, octal: 8, decimal: 10 };
const PRE = { binary: '0b', hex: '0x', octal: '0o', decimal: '' };

export const measure = (t) => {
  const bytes = enc.encode(t).length;
  return { chars: [...t].length, bytes, bits: bytes * 8 };
};

function toUnits(bytes, width, little) {
  const size = width === 7 ? 1 : width / 8;
  if (size === 1) return Array.from(bytes);
  const out = [];
  for (let i = 0; i < bytes.length; i += size) {
    const c = [];
    for (let j = 0; j < size; j++) c.push(bytes[i + j] || 0);
    if (little) c.reverse();
    out.push(c.reduce((a, b) => a * 256 + b, 0));
  }
  return out;
}
function fromUnits(units, width, little) {
  const size = width === 7 ? 1 : width / 8, out = [];
  for (const u of units) {
    const c = [];
    let v = u;
    for (let j = 0; j < size; j++) { c.unshift(v % 256); v = Math.floor(v / 256); }
    if (little) c.reverse();
    out.push(...c);
  }
  return Uint8Array.from(out);
}

export function encode(text, o) {
  const bytes = enc.encode(text);
  if (!bytes.length) return { out: '', error: null, note: '', warn: '' };
  if (o.format === 'base64') {
    let s = '';
    for (const b of bytes) s += String.fromCharCode(b);
    return { out: btoa(s), error: null, note: '', warn: '' };
  }
  let width = o.width, note = '';
  if (width === 7 && bytes.some((b) => b > 127)) { width = 8; note = 'Non-ASCII text needs 8 bits, so width 7 was widened.'; }
  const units = toUnits(bytes, width, o.little);
  const f = o.format;
  const pad = { binary: width, hex: Math.ceil(width / 4), octal: Math.ceil(width / 3), decimal: 0 }[f];
  const grp = f === 'binary' && o.group && o.group < width && o.sep !== 'none';
  const toks = units.map((u) => {
    let s = u.toString(RADIX[f]).padStart(pad, '0');
    if (f === 'hex' && o.upper) s = s.toUpperCase();
    if (grp) s = s.match(new RegExp('.{1,' + o.group + '}', 'g')).join(' ');
    return (o.prefix ? PRE[f] : '') + s;
  });
  return { out: toks.join(SEPS[o.sep] ?? ' '), error: null, note, warn: '' };
}

function parseUnits(s, fmt, width) {
  const radix = RADIX[fmt];
  const pre = { binary: /0b/gi, hex: /0x/gi, octal: /0o/gi }[fmt];
  const t = pre ? s.replace(pre, ' ') : s;
  const bad = { binary: /[^01\s,;_-]/, hex: /[^0-9a-f\s,;_-]/i, octal: /[^0-7\s,;_-]/, decimal: /[^0-9\s,;_-]/ }[fmt];
  const m = t.match(bad);
  if (m) throw new Error('Invalid character "' + m[0] + '" for ' + fmt + '.');
  const toks = t.split(/[\s,;_-]+/).filter(Boolean);
  if (!toks.length) return [];
  if (fmt === 'binary' || fmt === 'hex') {
    const dig = fmt === 'binary' ? width : Math.ceil(width / 4);
    const lens = toks.map((x) => x.length);
    const uniform = lens.every((l) => l === lens[0]);
    if (toks.length > 1 && !uniform && lens.every((l) => l <= dig)) return toks.map((x) => parseInt(x, radix));
    const all = toks.join('');
    if (all.length % dig) throw new Error('Length ' + all.length + ' is not a multiple of ' + dig + ' digits per unit.');
    const out = [];
    for (let i = 0; i < all.length; i += dig) out.push(parseInt(all.slice(i, i + dig), radix));
    return out;
  }
  const max = Math.pow(2, width === 7 ? 7 : width) - 1;
  return toks.map((x) => {
    const v = parseInt(x, radix);
    if (v > max) throw new Error('Value ' + x + ' exceeds the ' + width + '-bit range.');
    return v;
  });
}

export function decode(input, o) {
  const s = input.trim();
  if (!s) return { out: '', error: null, note: '', warn: '' };
  try {
    let bytes;
    if (o.format === 'base64') {
      let t = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(t)) throw new Error('Not valid Base64.');
      t = t.replace(/=+$/, '');
      if (t.length % 4 === 1) throw new Error('Base64 length is invalid.');
      while (t.length % 4) t += '=';
      bytes = Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
    } else {
      const width = o.width;
      bytes = fromUnits(parseUnits(s, o.format, width), width, o.little);
      if (width > 8) { let n = bytes.length; while (n > 0 && bytes[n - 1] === 0) n--; bytes = bytes.slice(0, n); }
    }
    let text, warn = '';
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
    catch { text = new TextDecoder().decode(bytes); warn = 'Bytes are not valid UTF-8, replacement characters were used.'; }
    return { out: text, error: null, note: '', warn };
  } catch (e) {
    return { out: '', error: e.message, note: '', warn: '' };
  }
}

export function detect(input) {
  const s = input.trim();
  if (!s) return null;
  if (/^(0o[0-7]+[\s,;]*)+$/i.test(s)) return 'octal';
  const nb = s.replace(/0b/gi, ' ');
  if (/^[01\s,;_]+$/.test(nb) && nb.replace(/[^01]/g, '').length >= 7) return 'binary';
  if (/^(0x[0-9a-f]+[\s,;]*)+$/i.test(s)) return 'hex';
  const compact = s.replace(/[\s,;]/g, '');
  if (/^[0-9a-f\s,;]+$/i.test(s) && /[a-f]/i.test(s) && compact.length % 2 === 0) return 'hex';
  if (/^\d{1,3}([\s,;]+\d{1,3})*$/.test(s) && s.split(/[\s,;]+/).every((x) => +x <= 255)) return 'decimal';
  const t = s.replace(/\s+/g, '');
  if (t.length >= 4 && t.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(t)) return 'base64';
  return null;
}

export function inspect(ch) {
  const cp = ch.codePointAt(0);
  const b = [...enc.encode(ch)];
  return { char: ch, cp, hex: cp.toString(16).toUpperCase(), dec: cp, oct: cp.toString(8), bytes: b, bin: b.map((x) => x.toString(2).padStart(8, '0')) };
}
