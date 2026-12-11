import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Select from '../Select';
import Toggle from '../Toggle';
import { Row } from '../Field';
import CopyRow from '../CopyRow';
import { parseBig, groupStr } from '../../utils/bits';

const BASES = [{ value: 2, label: 'From binary' }, { value: 8, label: 'From octal' }, { value: 10, label: 'From decimal' }, { value: 16, label: 'From hex' }];
const OUT = [[2, 'BIN', 4], [8, 'OCT', 3], [10, 'DEC', 3], [16, 'HEX', 2]];

export default function NumberConv() {
  const [inp, setInp] = useState('255'), [base, setBase] = useState(10), [g, setG] = useState(true);
  let v = null, err = '';
  try { v = parseBig(inp, base); } catch (e) { err = e.message; }
  return (
    <section className="card stack">
      <span className="label">Number base converter</span>
      <Select value={base} options={BASES} onChange={setBase} label="Input base" />
      <input className="inp" value={inp} onChange={(e) => setInp(e.target.value)} inputMode={base === 10 ? 'numeric' : 'text'}
        placeholder="Enter a whole number" aria-label="Number" />
      <Row label="Group digits"><Toggle checked={g} onChange={setG} label="Group digits" /></Row>
      {err && <div className="alert" role="alert"><AlertTriangle size={16} style={{ flex: 'none', marginTop: 3 }} /><span>{err}</span></div>}
      {v != null && !err && (
        <div className="stack" style={{ gap: 0 }}>
          {OUT.map(([r, l, n]) => {
            const s = v.toString(r).toUpperCase();
            return <CopyRow key={l} label={l} value={g ? groupStr(s, n) : s} />;
          })}
          <CopyRow label="BITS" value={String(v.toString(2).length)} />
        </div>
      )}
    </section>
  );
}
