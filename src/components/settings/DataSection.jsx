import { useState, useRef } from 'react';
import { Download, Upload, Trash2, RotateCcw } from 'lucide-react';
import Button from '../Button';
import Modal from '../Modal';
import { Row } from '../Field';
import { useToast } from '../../hooks/useToast';
import { useSettings } from '../../hooks/useSettings';
import { keys, load, save, clearAll } from '../../utils/storage';
import { clearHistory, dayKey } from '../../utils/store';
import { download } from '../../utils/file';

const usedKb = () => {
  try { return (keys().reduce((n, k) => n + (localStorage.getItem('bhx:' + k) || '').length, 0) / 1024).toFixed(1); }
  catch { return '0.0'; }
};

export default function DataSection() {
  const toast = useToast(), { reset } = useSettings();
  const [ask, setAsk] = useState(null);
  const ref = useRef(null);
  const backup = () => {
    const data = Object.fromEntries(keys().map((k) => [k, load(k, null)]));
    download('binahex-backup-' + dayKey() + '.json', JSON.stringify({ app: 'binahex', v: 1, exported: new Date().toISOString(), data }, null, 2), 'application/json');
    toast('Backup downloaded');
  };
  const restore = async (f) => {
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (!j || j.app !== 'binahex' || !j.data || typeof j.data !== 'object') throw new Error('bad');
      Object.entries(j.data).forEach(([k, v]) => save(k, v));
      toast('Backup restored, reloading');
      setTimeout(() => location.reload(), 700);
    } catch { toast('That is not a Binahex backup file', { type: 'error' }); }
  };
  const ACT = {
    history: { t: 'Clear history?', d: 'All history entries on this device will be removed.', go: () => { clearHistory(); toast('History cleared'); } },
    reset: { t: 'Reset settings?', d: 'All settings go back to their defaults. Your data is kept.', go: () => { reset(); toast('Settings reset'); } },
    all: {
      t: 'Clear all data?', d: 'History, favorites, presets, stats, quiz scores, drafts and settings will be deleted. This cannot be undone.',
      go: () => { clearAll(); try { sessionStorage.clear(); } catch {} setTimeout(() => location.reload(), 300); },
    },
  };
  const a = ask && ACT[ask];
  return (
    <section className="card stack">
      <div className="row between"><span className="label">Data</span><span className="chip">{usedKb()} KB used</span></div>
      <Row label="Backup" hint="Download everything as JSON"><Button size="sm" icon={Download} onClick={backup}>Backup</Button></Row>
      <Row label="Restore" hint="Load a Binahex backup file"><Button size="sm" icon={Upload} onClick={() => ref.current.click()}>Restore</Button></Row>
      <Row label="Clear history"><Button size="sm" variant="danger" icon={Trash2} onClick={() => setAsk('history')}>Clear</Button></Row>
      <Row label="Reset to defaults" hint="Settings only"><Button size="sm" icon={RotateCcw} onClick={() => setAsk('reset')}>Reset</Button></Row>
      <Row label="Clear all data" hint="Fresh start"><Button size="sm" variant="danger" icon={Trash2} onClick={() => setAsk('all')}>Delete</Button></Row>
      <input ref={ref} type="file" accept=".json,application/json" hidden onChange={(e) => { restore(e.target.files[0]); e.target.value = ''; }} />
      <Modal open={!!a} onClose={() => setAsk(null)} title={a ? a.t : ''}
        footer={<><Button onClick={() => setAsk(null)}>Cancel</Button><Button variant="primary" onClick={() => { a.go(); setAsk(null); }}>Confirm</Button></>}>
        <p className="muted sm">{a ? a.d : ''}</p>
      </Modal>
    </section>
  );
}
