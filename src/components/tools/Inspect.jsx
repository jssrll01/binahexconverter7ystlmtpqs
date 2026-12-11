import { useState } from 'react';
import { ScanSearch } from 'lucide-react';
import { inspect } from '../../utils/convert';
import { EmptyState } from '../StateViews';

export default function Inspect() {
  const [t, setT] = useState('Hi é');
  const all = [...t], chars = all.slice(0, 200);
  return (
    <section className="card stack">
      <span className="label">Character inspector</span>
      <input className="inp" value={t} onChange={(e) => setT(e.target.value)} placeholder="Type any text or symbols" aria-label="Text to inspect" />
      {chars.length ? (
        <div className="list">
          {chars.map((c, i) => {
            const r = inspect(c);
            return (
              <div className="li" key={i}>
                <span className="glyph">{c === ' ' ? 'SP' : c}</span>
                <div className="li-t">
                  <b>U+{r.hex.padStart(4, '0')} - dec {r.dec}</b>
                  <span>UTF-8 {r.bytes.length} byte{r.bytes.length > 1 ? 's' : ''}: {r.bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')}</span>
                  <span className="mono">{r.bin.join(' ')}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState small icon={ScanSearch} title="Nothing to inspect" text="Type something above to see each character broken down." />
      )}
      {all.length > 200 && <div className="note">Showing the first 200 characters.</div>}
    </section>
  );
}
