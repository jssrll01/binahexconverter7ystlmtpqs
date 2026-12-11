import { useState } from 'react';
import { History as HistIcon, Copy, Check } from 'lucide-react';
import Button from '../Button';
import Toggle from '../Toggle';
import { Row } from '../Field';
import { useCopy } from '../CopyRow';
import { useToast } from '../../hooks/useToast';
import { getHistory } from '../../utils/store';

export default function Replace() {
  const toast = useToast(), copy = useCopy();
  const [src, setSrc] = useState(() => (getHistory()[0] || {}).output || '01001000 01101001');
  const [find, setFind] = useState('0'), [rep, setRep] = useState('.'), [cs, setCs] = useState(true), [rx, setRx] = useState(false);
  let re = null, err = '';
  if (find) {
    try { re = new RegExp(rx ? find : find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), cs ? 'g' : 'gi'); }
    catch (e) { err = 'Invalid pattern: ' + e.message; }
  }
  const count = re ? (src.match(re) || []).length : 0;
  const out = re ? src.replace(re, rx ? rep : rep.replace(/\$/g, '$$$$')) : src;
  const loadLast = () => {
    const h = getHistory()[0];
    if (h) { setSrc(h.output); toast('Loaded last output'); } else toast('No history yet', { type: 'info' });
  };
  return (
    <section className="card stack">
      <div className="row between">
        <span className="label">Find and replace</span>
        <Button size="sm" icon={HistIcon} onClick={loadLast}>Last output</Button>
      </div>
      <textarea className="ta" rows={4} value={src} onChange={(e) => setSrc(e.target.value)} spellCheck={false} aria-label="Source text" />
      <div className="grid2">
        <input className="inp" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find" aria-label="Find" />
        <input className="inp" value={rep} onChange={(e) => setRep(e.target.value)} placeholder="Replace with" aria-label="Replace with" />
      </div>
      <Row label="Match case"><Toggle checked={cs} onChange={setCs} label="Match case" /></Row>
      <Row label="Regular expression"><Toggle checked={rx} onChange={setRx} label="Regular expression" /></Row>
      {err ? <div className="alert" role="alert">{err}</div> : <span className="chip" style={{ alignSelf: 'flex-start' }}>{count} match{count === 1 ? '' : 'es'}</span>}
      <div className="out selectable">{out}</div>
      <div className="row wrap">
        <Button variant="primary" icon={Copy} onClick={() => copy(out, 'Result copied')}>Copy</Button>
        <Button icon={Check} disabled={!count} onClick={() => { setSrc(out); toast('Replaced ' + count); }}>Apply</Button>
      </div>
    </section>
  );
}
