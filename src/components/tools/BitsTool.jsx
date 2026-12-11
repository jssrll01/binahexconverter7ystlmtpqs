import { useState } from 'react';
import Segmented from '../Segmented';
import Button from '../Button';
import BitGrid from '../BitGrid';
import CopyRow from '../CopyRow';

const mask = (w) => (w === 32 ? 0xffffffff : 2 ** w - 1);

export default function BitsTool() {
  const [w, setW] = useState(8), [v, setV] = useState(72);
  const M = mask(w);
  const set = (n) => setV((n & M) >>> 0);
  const bits = v.toString(2).padStart(w, '0');
  const signed = v >= 2 ** (w - 1) ? v - 2 ** w : v;
  return (
    <section className="card stack">
      <span className="label">Bit grid - tap bits to flip</span>
      <Segmented value={w} onChange={(x) => { setW(x); setV((p) => (p & mask(x)) >>> 0); }}
        options={[8, 16, 32].map((x) => ({ value: x, label: x + ' bit' }))} />
      <BitGrid bits={bits} onToggle={(i) => set(v ^ (2 ** (w - 1 - i)))} />
      <div className="row wrap" style={{ gap: 'var(--sp-2)' }}>
        <Button size="sm" onClick={() => set(0)}>Clear</Button>
        <Button size="sm" onClick={() => set(M)}>Fill</Button>
        <Button size="sm" onClick={() => set(~v)}>Invert</Button>
        <Button size="sm" onClick={() => set(v * 2)}>Shift left</Button>
        <Button size="sm" onClick={() => set(Math.floor(v / 2))}>Shift right</Button>
        <Button size="sm" onClick={() => set(Math.floor(Math.random() * 2 ** w))}>Random</Button>
      </div>
      <div className="stack" style={{ gap: 0 }}>
        <CopyRow label="DEC" value={String(v)} />
        <CopyRow label="SIGN" value={String(signed)} />
        <CopyRow label="HEX" value={'0x' + v.toString(16).toUpperCase().padStart(w / 4, '0')} />
        <CopyRow label="OCT" value={v.toString(8)} />
        <CopyRow label="ONES" value={String(bits.split('').filter((b) => b === '1').length)} />
        {w === 8 && v > 32 && v < 127 && <CopyRow label="CHAR" value={String.fromCharCode(v)} />}
      </div>
    </section>
  );
}
