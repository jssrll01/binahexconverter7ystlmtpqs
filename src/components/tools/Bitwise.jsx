import { useState } from 'react';
import Select from '../Select';
import Field from '../Field';
import BitGrid from '../BitGrid';
import CopyRow from '../CopyRow';
import { bitop, parseBig } from '../../utils/bits';

const OPS = [
  { value: 'and', label: 'AND (a & b)' }, { value: 'or', label: 'OR (a | b)' }, { value: 'xor', label: 'XOR (a ^ b)' },
  { value: 'not', label: 'NOT (~a)' }, { value: 'shl', label: 'Shift left (a << b)' }, { value: 'shr', label: 'Shift right (a >> b)' },
];
const W = [8, 16, 32].map((w) => ({ value: w, label: w + ' bit' }));
const num = (s) => {
  const t = s.trim();
  if (!t) return 0;
  const r = /^0x/i.test(t) ? 16 : /^0b/i.test(t) ? 2 : /^0o/i.test(t) ? 8 : 10;
  return Number(parseBig(t, r));
};

export default function Bitwise() {
  const [a, setA] = useState('0b1100'), [b, setB] = useState('0b1010'), [op, setOp] = useState('and'), [w, setW] = useState(8);
  const M = 2 ** w, unary = op === 'not', shift = op === 'shl' || op === 'shr';
  let A = 0, B = 0, err = '';
  try { A = num(a) % M; B = num(b); } catch (e) { err = e.message; }
  const Bv = shift ? Math.min(B, 31) : B % M;
  const r = err ? 0 : bitop(op, A, Bv, w);
  const bin = (x) => x.toString(2).padStart(w, '0');
  return (
    <section className="card stack">
      <span className="label">Bitwise operations</span>
      <div className="grid2">
        <Select value={op} options={OPS} onChange={setOp} label="Operation" />
        <Select value={w} options={W} onChange={setW} label="Width" />
      </div>
      <Field label="A (decimal, 0x hex or 0b binary)">
        <input className="inp" value={a} onChange={(e) => setA(e.target.value)} aria-label="Value A" />
      </Field>
      {!unary && (
        <Field label={shift ? 'Shift by (0 to 31)' : 'B'}>
          <input className="inp" value={b} onChange={(e) => setB(e.target.value)} aria-label="Value B" />
        </Field>
      )}
      {err ? (
        <div className="alert" role="alert">{err}</div>
      ) : (
        <>
          <span className="label">A</span>
          <BitGrid bits={bin(A)} />
          {!unary && !shift && (<><span className="label">B</span><BitGrid bits={bin(Bv)} /></>)}
          <span className="label">Result</span>
          <BitGrid bits={bin(r)} />
          <div className="stack" style={{ gap: 0 }}>
            <CopyRow label="DEC" value={String(r)} />
            <CopyRow label="HEX" value={'0x' + r.toString(16).toUpperCase()} />
            <CopyRow label="BIN" value={bin(r)} />
          </div>
        </>
      )}
    </section>
  );
}
