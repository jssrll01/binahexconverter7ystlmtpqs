import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Pin, PinOff, Pencil, Trash2, Star, SearchX } from 'lucide-react';
import Page from '../components/Page';
import Button from '../components/Button';
import Modal from '../components/Modal';
import EntryRow from '../components/EntryRow';
import { EmptyState } from '../components/StateViews';
import { useCopy } from '../components/CopyRow';
import { useToast } from '../hooks/useToast';
import useData from '../hooks/useData';
import { getFavorites, patchFavorite, removeFavorite } from '../utils/store';

export default function Favorites() {
  const nav = useNavigate(), toast = useToast(), copy = useCopy();
  const favs = useData(getFavorites);
  const [q, setQ] = useState(''), [edit, setEdit] = useState(null), [name, setName] = useState('');
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return favs
      .filter((f) => !t || ((f.label || '') + '\n' + f.input + '\n' + f.output).toLowerCase().includes(t))
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.ts - a.ts);
  }, [favs, q]);
  const openEdit = (f) => { setEdit(f); setName(f.label || ''); };
  const saveName = () => { patchFavorite(edit.id, { label: name.trim() }); setEdit(null); toast('Renamed'); };
  return (
    <Page cards={3}>
      <div className="stack">
        <h1 className="h1">Favorites</h1>
        <p className="muted sm">Pinned items stay on top.</p>
      </div>
      {favs.length === 0 ? (
        <section className="card">
          <EmptyState icon={Star} title="No favorites yet" text="Tap the star on any output in Convert or History to keep it here."
            action={<Button variant="primary" onClick={() => nav('/convert')}>Open converter</Button>} />
        </section>
      ) : (
        <section className="card stack">
          <input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search favorites" aria-label="Search favorites" />
          {list.length === 0 ? (
            <EmptyState small icon={SearchX} title="No matches" text="Try a different search." />
          ) : (
            <div className="list">
              {list.map((f) => (
                <EntryRow key={f.id} e={f} onOpen={() => nav('/convert', { state: { input: f.input, mode: f.mode, format: f.format } })}>
                  <Button variant="ghost" iconOnly icon={f.pinned ? PinOff : Pin} label={f.pinned ? 'Unpin' : 'Pin'}
                    style={f.pinned ? { color: 'var(--accent)' } : null} onClick={() => patchFavorite(f.id, { pinned: !f.pinned })} />
                  <Button variant="ghost" iconOnly icon={Pencil} label="Rename" onClick={() => openEdit(f)} />
                  <Button variant="ghost" iconOnly icon={Copy} label="Copy output" onClick={() => copy(f.output, 'Output copied')} />
                  <Button variant="ghost" iconOnly icon={Trash2} label="Remove" onClick={() => { removeFavorite(f.id); toast('Removed', { type: 'info' }); }} />
                </EntryRow>
              ))}
            </div>
          )}
        </section>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title="Rename favorite"
        footer={<><Button onClick={() => setEdit(null)}>Cancel</Button><Button variant="primary" onClick={saveName}>Save</Button></>}>
        <input className="inp" value={name} onChange={(e) => setName(e.target.value)} placeholder="Label (leave empty to use the input)"
          maxLength={60} aria-label="Label" onKeyDown={(e) => { if (e.key === 'Enter') saveName(); }} />
      </Modal>
    </Page>
  );
}
