import { useState } from 'react';
import CopyRow from '../CopyRow';
import { checks } from '../../utils/bits';

const h2 = (n) => n.toString(16).toUpperCase().padStart(2, '0');

export default function Checks() {
  const [t, setT] = useState('Binahex');
  const c = checks(t);
  return (
    <section className="card stack">
      <span className="label">Checksum and parity</span>
      <textarea className="ta" rows={3} value={t} onChange={(e) => setT(e.target.value)} spellCheck={false} placeholder="Type text to check" aria-label="Text to check" />
      <div className="stats">
        <div className="stat"><b>{c.bytes}</b><span className="label">Bytes</span></div>
        <div className="stat"><b>{c.ones}</b><span className="label">1 bits</span></div>
        <div className="stat"><b>{c.even}</b><span className="label">Even parity</span></div>
      </div>
      <div className="stack" style={{ gap: 0 }}>
        <CopyRow label="ODD" value={String(c.odd)} />
        <CopyRow label="SUM8" value={c.sum + ' (0x' + h2(c.sum) + ')'} />
        <CopyRow label="XOR8" value={c.xor + ' (0x' + h2(c.xor) + ')'} />
        <CopyRow label="CRC32" value={c.crc} />
      </div>
      <div className="note">The even parity bit makes the total count of 1 bits even. SUM8 and XOR8 are 8-bit checksums. CRC-32 uses the standard IEEE polynomial.</div>
    </section>
  );
}
