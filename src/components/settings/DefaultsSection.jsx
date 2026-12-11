import Select from '../Select';
import Segmented from '../Segmented';
import Toggle from '../Toggle';
import Field, { Row } from '../Field';
import { useSettings } from '../../hooks/useSettings';
import { FORMATS } from '../../utils/convert';

const FMT = FORMATS.map((f) => ({ value: f.id, label: f.label }));
const SEPS = [{ value: 'space', label: 'Space' }, { value: 'comma', label: 'Comma' }, { value: 'none', label: 'None' }, { value: 'newline', label: 'New line' }];
const WIDTHS = [7, 8, 16, 32].map((w) => ({ value: w, label: w + ' bit' }));

export default function DefaultsSection() {
  const { s, set } = useSettings();
  const tg = (k, label, hint) => <Row label={label} hint={hint}><Toggle checked={s[k]} onChange={(v) => set(k, v)} label={label} /></Row>;
  return (
    <section className="card stack">
      <span className="label">Conversion defaults</span>
      <Field label="Default format"><Select value={s.defaultFormat} options={FMT} onChange={(v) => set('defaultFormat', v)} label="Default format" /></Field>
      <div className="grid2">
        <Field label="Separator"><Select value={s.defaultSeparator} options={SEPS} onChange={(v) => set('defaultSeparator', v)} label="Separator" /></Field>
        <Field label="Bit width"><Select value={s.defaultWidth} options={WIDTHS} onChange={(v) => set('defaultWidth', v)} label="Bit width" /></Field>
      </div>
      <Field label="Bit grouping">
        <Segmented value={s.defaultGroup} onChange={(v) => set('defaultGroup', v)} options={[{ value: 0, label: 'Off' }, { value: 4, label: '4 bits' }, { value: 8, label: '8 bits' }]} />
      </Field>
      <Field label="Byte order">
        <Segmented value={s.defaultEndian} onChange={(v) => set('defaultEndian', v)} options={[{ value: 'big', label: 'Big-endian' }, { value: 'little', label: 'Little-endian' }]} />
      </Field>
      {tg('defaultUpper', 'Uppercase hex')}
      {tg('defaultPrefix', 'Prefixes', '0b, 0x or 0o')}
      {tg('autoDetect', 'Auto-detect when decoding')}
      {tg('autoSaveDraft', 'Auto-save draft', 'Keep your input between visits')}
      <p className="muted sm">New defaults apply when Convert opens without a saved draft.</p>
    </section>
  );
}
