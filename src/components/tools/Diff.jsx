import { useState, useMemo } from 'react';
import { GitCompare } from 'lucide-react';
import Select from '../Select';
import Field from '../Field';
import { EmptyState } from '../StateViews';
import { encode, FORMATS } from '../../utils/convert';
import { diffWords } from '../../utils/bits';

const AS = [{ value: 'raw', label: 'Compare as typed' }, ...FORMATS.map((f) => ({ value: f.id, label: 'Compare as ' + f.label }))];
const O = { width: 8, group: 8, sep: 'space', upper: true, prefix: false, little: false };

export default function Diff() {
  const [a, setA] = useState('Hello'), [b, setB] = useState('Help!'), [mode, setMode] = useState('binary');
  const d = useMemo(() => {
    const cv = (t) => (mode === 'raw' ? t : encode(t, { ...O, format: mode }).out);
    return diffWords(cv(a), cv(b));
  }, [a, b, mode]);
  const add = d.filter((x) => x.k === 'add').length, del = d.filter((x) => x.k === 'del').length;
  return (
    <section className="card stack">
      <span className="label">Text diff</span>
      <Select value={mode} options={AS} onChange={setMode} label="Compare as" />
      <Field label="Text A"><textarea className="ta" rows={2} value={a} onChange={(e) => setA(e.target.value)} spellCheck={false} aria-label="Text A" /></Field>
      <Field label="Text B"><textarea className="ta" rows={2} value={b} onChange={(e) => setB(e.target.value)} spellCheck={false} aria-label="Text B" /></Field>
      {!a && !b ? (
        <EmptyState small icon={GitCompare} title="Nothing to compare" text="Type into both boxes to see the differences." />
      ) : (
        <>
          <div className="row wrap">
            <span className="chip">+{add} added</span>
            <span className="chip">-{del} removed</span>
            {!add && !del && <span className="chip">Identical</span>}
          </div>
          <div className="out diff selectable">
            {d.map((x, i) => <span key={i}><span className={x.k === 'eq' ? undefined : x.k}>{x.t}</span> </span>)}
          </div>
        </>
      )}
    </section>
  );
}
