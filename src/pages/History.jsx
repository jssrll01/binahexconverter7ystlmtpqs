import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Star, Trash2, History as HistoryIcon, SearchX } from 'lucide-react';
import Page from '../components/Page';
import Button from '../components/Button';
import Segmented from '../components/Segmented';
import Select from '../components/Select';
import DatePicker from '../components/DatePicker';
import Modal from '../components/Modal';
import EntryRow from '../components/EntryRow';
import { EmptyState } from '../components/StateViews';
import { useCopy } from '../components/CopyRow';
import { useToast } from '../hooks/useToast';
import useData from '../hooks/useData';
import { getHistory, getFavorites, removeHistory, clearHistory, toggleFavorite, dayKey } from '../utils/store';
import { FORMATS } from '../utils/convert';

const FMT = [{ value: 'all', label: 'All formats' }, ...FORMATS.map((f) => ({ value: f.id, label: f.label }))];

export default function History() {
  const nav = useNavigate(), toast = useToast(), copy = useCopy();
  const hist = useData(getHistory), favs = useData(getFavorites);
  const [q, setQ] = useState(''), [mode, setMode] = useState('all'), [fmt, setFmt] = useState('all'), [date, setDate] = useState('');
  const [n, setN] = useState(30), [ask, setAsk] = useState(false);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return hist.filter((h) => (mode === 'all' || h.mode === mode) && (fmt === 'all' || h.format === fmt)
      && (!date || dayKey(new Date(h.ts)) === date) && (!t || (h.input + '\n' + h.output).toLowerCase().includes(t)));
  }, [hist, q, mode, fmt, date]);
  const isFav = (h) => favs.some((f) => f.input === h.input && f.mode === h.mode && f.format === h.format);
  const filtered = q || mode !== 'all' || fmt !== 'all' || date;
  const resetF = () => { setQ(''); setMode('all'); setFmt('all'); setDate(''); };
  const star = (h) => {
    const on = toggleFavorite({ input: h.input, output: h.output, mode: h.mode, format: h.format, opts: h.opts });
    toast(on ? 'Saved to favorites' : 'Removed from favorites', { type: 'info' });
  };
  return (
    <Page cards={3}>
      <div className="row between">
        <h1 className="h1">History</h1>
        {hist.length > 0 && <Button size="sm" variant="danger" icon={Trash2} onClick={() => setAsk(true)}>Clear</Button>}
      </div>
      {hist.length === 0 ? (
        <section className="card">
          <EmptyState icon={HistoryIcon} title="No history yet" text="Every conversion is saved here automatically, on this device only."
            action={<Button variant="primary" onClick={() => nav('/convert')}>Start converting</Button>} />
        </section>
      ) : (
        <>
          <section className="card stack">
            <input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search input or output" aria-label="Search history" />
            <Segmented value={mode} onChange={setMode} options={[{ value: 'all', label: 'All' }, { value: 'encode', label: 'Encode' }, { value: 'decode', label: 'Decode' }]} />
            <div className="grid2">
              <Select value={fmt} options={FMT} onChange={setFmt} label="Format filter" />
              <DatePicker value={date} onChange={setDate} label="Any date" max={dayKey()} end />
            </div>
          </section>
          <section className="card stack">
            <div className="row between">
              <span className="label">{list.length} of {hist.length}</span>
              {filtered && <Button size="sm" variant="ghost" onClick={resetF}>Reset filters</Button>}
            </div>
            {list.length === 0 ? (
              <EmptyState small icon={SearchX} title="No matches" text="Try a different search or filter." />
            ) : (
              <div className="list">
                {list.slice(0, n).map((h) => (
                  <EntryRow key={h.id} e={h} onOpen={() => nav('/convert', { state: { input: h.input, mode: h.mode, format: h.format } })}>
                    <Button variant="ghost" iconOnly icon={Copy} label="Copy output" onClick={() => copy(h.output, 'Output copied')} />
                    <Button variant="ghost" iconOnly icon={Star} label="Favorite" style={isFav(h) ? { color: 'var(--accent)' } : null} onClick={() => star(h)} />
                    <Button variant="ghost" iconOnly icon={Trash2} label="Delete" onClick={() => { removeHistory(h.id); toast('Deleted', { type: 'info' }); }} />
                  </EntryRow>
                ))}
              </div>
            )}
            {list.length > n && <Button onClick={() => setN(n + 30)}>Show more</Button>}
          </section>
        </>
      )}
      <Modal open={ask} onClose={() => setAsk(false)} title="Clear history?"
        footer={<><Button onClick={() => setAsk(false)}>Cancel</Button><Button variant="primary" onClick={() => { clearHistory(); setAsk(false); toast('History cleared'); }}>Clear all</Button></>}>
        <p className="muted sm">This removes all {hist.length} entries from this device. Favorites are kept.</p>
      </Modal>
    </Page>
  );
}
