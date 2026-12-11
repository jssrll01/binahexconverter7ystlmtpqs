import { Trash2, RotateCcw, SlidersHorizontal } from 'lucide-react';
import Button from '../Button';
import { EmptyState } from '../StateViews';
import useData from '../../hooks/useData';
import { useToast } from '../../hooks/useToast';
import { getPresets, savePresets, DEFAULT_PRESETS } from '../../utils/store';
import { fmtLabel } from '../../utils/convert';

export default function PresetsSection() {
  const presets = useData(getPresets), toast = useToast();
  return (
    <section className="card stack">
      <div className="row between">
        <span className="label">Presets</span>
        <Button size="sm" icon={RotateCcw} onClick={() => { savePresets(DEFAULT_PRESETS); toast('Presets restored'); }}>Restore</Button>
      </div>
      {presets.length === 0 ? (
        <EmptyState small icon={SlidersHorizontal} title="No presets" text="Save one from the Convert options panel." />
      ) : (
        <div className="list">
          {presets.map((p) => (
            <div className="li" key={p.id}>
              <div className="li-t">
                <b>{p.name}</b>
                <span>{fmtLabel(p.o.format)} - {p.o.width || 8} bit - {p.o.sep || 'space'}{p.o.little ? ' - LE' : ''}</span>
              </div>
              <Button variant="ghost" iconOnly icon={Trash2} label={'Delete ' + p.name}
                onClick={() => { savePresets(presets.filter((x) => x.id !== p.id)); toast('Preset deleted', { type: 'info' }); }} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
