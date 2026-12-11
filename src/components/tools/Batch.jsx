import { useState, useMemo } from 'react';
import { Copy, Download } from 'lucide-react';
import Segmented from '../Segmented';
import Select from '../Select';
import Button from '../Button';
import { useCopy } from '../CopyRow';
import { useSettings } from '../../hooks/useSettings';
import { useToast } from '../../hooks/useToast';
import { encode, decode, FORMATS } from '../../utils/convert';
import { download } from '../../utils/file';
import { dayKey } from '../../utils/store';

const FMT = FORMATS.map((f) => ({ value: f.id, label: f.label }));

export default function Batch() {
  const { s } = useSettings();
  const toast = useToast(), copy = useCopy();
  const [mode, setMode] = useState('encode'), [f, setF] = useState(s.defaultFormat), [inp, setInp] = useState('Hello\nWorld\nBinahex');
  const rows = useMemo(() => {
    const o = {
      format: f, width: s.defaultWidth, little: s.defaultEndian === 'little', group: s.defaultGroup,
      sep: s.defaultSeparator === 'newline' ? 'space' : s.defaultSeparator, upper: s.defaultUpper, prefix: s.defaultPrefix,
    };
    return inp.split('\n').slice(0, 500).map((l) => (l.trim() ? (mode === 'encode' ? encode(l, o) : decode(l, o)) : { out: '', error: null }));
  }, [inp, mode, f, s]);
  const out = rows.map((r) => (r.error ? '! ' + r.error : r.out)).join('\n');
  const bad = rows.filter((r) => r.error).length, ok = rows.filter((r) => !r.error && r.out).length;
  const exp = () => {
    if (!ok) return toast('Nothing to export yet', { type: 'info' });
    download('binahex-batch-' + dayKey() + '.txt', out);
    toast('Exported TXT');
  };
  return (
    <section className="card stack">
      <span className="label">Batch convert - one item per line</span>
      <Segmented value={mode} onChange={setMode} options={[{ value: 'encode', label: 'Encode' }, { value: 'decode', label: 'Decode' }]} />
      <Select value={f} options={FMT} onChange={setF} label="Format" />
      <textarea className="ta" rows={6} value={inp} onChange={(e) => setInp(e.target.value)} spellCheck={false} placeholder="One item per line" aria-label="Lines to convert" />
      <div className="row wrap">
        <span className="chip">{ok} converted</span>
        {bad > 0 && <span className="chip">{bad} errors</span>}
      </div>
      <div className="out selectable">{out}</div>
      <div className="row wrap">
        <Button variant="primary" icon={Copy} onClick={() => copy(out, 'All lines copied')}>Copy all</Button>
        <Button icon={Download} onClick={exp}>Export TXT</Button>
      </div>
      {inp.split('\n').length > 500 && <div className="note">Only the first 500 lines are converted.</div>}
    </section>
  );
}
