import { useState, useMemo } from 'react';
import BitGrid from '../BitGrid';
import CopyRow from '../CopyRow';
import Toggle from '../Toggle';
import { Row } from '../Field';
import { EmptyState } from '../StateViews';

const CTRL = 'NUL SOH STX ETX EOT ENQ ACK BEL BS TAB LF VT FF CR SO SI DLE DC1 DC2 DC3 DC4 NAK SYN ETB CAN EM SUB ESC FS GS RS US'.split(' ');
const nm = (c) => (c < 32 ? CTRL[c] : c === 127 ? 'DEL' : c === 32 ? 'SP' : String.fromCharCode(c));
const h2 = (c) => c.toString(16).toUpperCase().padStart(2, '0');

export default function Ascii() {
  const [sel, setSel] = useState(65), [pr, setPr] = useState(false), [q, setQ] = useState('');
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return Array.from({ length: 128 }, (_, i) => i).filter((c) => {
      if (pr && (c < 33 || c > 126)) return false;
      if (!t) return true;
      const n = nm(c).toLowerCase();
      return n === t || (t.length > 1 && n.includes(t)) || String(c) === t || h2(c).toLowerCase() === t.replace(/^0x/, '');
    });
  }, [pr, q]);
  return (
    <>
      <section className="card stack">
        <div className="row between"><span className="label">Selected</span><span className="chip">{nm(sel)}</span></div>
        <BitGrid bits={sel.toString(2).padStart(8, '0')} />
        <div className="stack" style={{ gap: 0 }}>
          <CopyRow label="DEC" value={String(sel)} />
          <CopyRow label="HEX" value={h2(sel)} />
          <CopyRow label="OCT" value={sel.toString(8).padStart(3, '0')} />
          <CopyRow label="BIN" value={sel.toString(2).padStart(8, '0')} />
          {sel > 32 && sel < 127 && <CopyRow label="CHAR" value={nm(sel)} />}
        </div>
      </section>
      <section className="card stack">
        <input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search char, decimal or hex" aria-label="Search ASCII" />
        <Row label="Printable only"><Toggle checked={pr} onChange={setPr} label="Printable only" /></Row>
        {list.length ? (
          <div className="ascii">
            {list.map((c) => (
              <button key={c} type="button" aria-pressed={c === sel} onClick={() => setSel(c)}>
                <b>{nm(c)}</b>
                <span>{c} / {h2(c)}</span>
              </button>
            ))}
          </div>
        ) : (
          <EmptyState small title="No match" text="Try a character, a decimal like 65 or hex like 41." />
        )}
      </section>
    </>
  );
}
