import { Download, Check } from 'lucide-react';
import Page from '../components/Page';
import Button from '../components/Button';
import Toggle from '../components/Toggle';
import Slider from '../components/Slider';
import Select from '../components/Select';
import Segmented from '../components/Segmented';
import Field, { Row } from '../components/Field';
import DefaultsSection from '../components/settings/DefaultsSection';
import PresetsSection from '../components/settings/PresetsSection';
import DataSection from '../components/settings/DataSection';
import { useSettings } from '../hooks/useSettings';
import useInstall from '../hooks/useInstall';
import { THEMES } from '../utils/defaults';
import { ROUTES } from '../routes';
import { tap, beep } from '../utils/feedback';

const RAD = ['Sharp', 'Small', 'Medium', 'Large'];
const NF = [{ value: 'space', label: '1 234 567' }, { value: 'comma', label: '1,234,567' }, { value: 'none', label: '1234567' }];

export default function Settings() {
  const { s, set } = useSettings();
  const { canInstall, install } = useInstall();
  const tg = (k, label, hint) => <Row label={label} hint={hint}><Toggle checked={s[k]} onChange={(v) => set(k, v)} label={label} /></Row>;
  const START = ROUTES.map((r) => ({ value: r.path, label: r.name }));
  return (
    <Page cards={4}>
      <div className="stack">
        <h1 className="h1">Settings</h1>
        <p className="muted sm">Saved automatically on this device.</p>
      </div>
      {canInstall && (
        <section className="card row between">
          <div><div className="sm">Install Binahex</div><small className="muted sm">Works offline from your home screen.</small></div>
          <Button variant="primary" icon={Download} onClick={install}>Install</Button>
        </section>
      )}
      <section className="card stack">
        <span className="label">Appearance</span>
        <Field label="Theme">
          <div className="swatches">
            {THEMES.map((t) => (
              <button key={t.id} type="button" className="sw" aria-pressed={s.theme === t.id} aria-label={t.name} title={t.name}
                style={{ background: t.color }} onClick={() => { tap(); set('theme', t.id); }}>
                {s.theme === t.id && <Check size={18} strokeWidth={3} />}
              </button>
            ))}
          </div>
        </Field>
        <Slider label="Accent intensity" value={s.accentIntensity} min={40} max={100} step={5} onChange={(v) => set('accentIntensity', v)} format={(v) => v + '%'} />
        <Slider label="Font size" value={s.fontSize} min={13} max={20} onChange={(v) => set('fontSize', v)} format={(v) => v + 'px'} />
        <Field label="UI font">
          <Segmented value={s.uiFont} onChange={(v) => set('uiFont', v)} options={[{ value: 'sans', label: 'Inter' }, { value: 'mono', label: 'JetBrains Mono' }]} />
        </Field>
        <Field label="Density">
          <Segmented value={s.density} onChange={(v) => set('density', v)} options={[{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }]} />
        </Field>
        <Slider label="Corner radius" value={s.radius} min={0} max={3} onChange={(v) => set('radius', v)} format={(v) => RAD[v]} />
      </section>
      <section className="card stack">
        <span className="label">Background and motion</span>
        {tg('rain', 'Digit rain', 'Falling 1 and 0 background')}
        {s.rain && <Slider label="Rain speed" value={s.rainSpeed} min={1} max={10} onChange={(v) => set('rainSpeed', v)} />}
        <Slider label="Animation speed" value={s.animSpeed} min={0.5} max={2} step={0.25} onChange={(v) => set('animSpeed', v)} format={(v) => v + 'x'} />
        {tg('reduceMotion', 'Reduce motion', 'Also follows your system setting')}
      </section>
      <DefaultsSection />
      <section className="card stack">
        <span className="label">Interface</span>
        {tg('navLabels', 'Bottom nav labels')}
        <Field label="Start page"><Select value={s.startPage} options={START} onChange={(v) => set('startPage', v)} label="Start page" /></Field>
        <Field label="Toast position">
          <Segmented value={s.toastPos} onChange={(v) => set('toastPos', v)} options={[{ value: 'top', label: 'Top' }, { value: 'bottom', label: 'Bottom' }]} />
        </Field>
        <Field label="Number format"><Select value={s.numFmt} options={NF} onChange={(v) => set('numFmt', v)} label="Number format" /></Field>
        {tg('haptics', 'Haptic feedback', 'Vibration on supported phones')}
        <Row label="Sounds" hint="Short terminal beeps">
          <div className="row" style={{ gap: 'var(--sp-2)' }}>
            {s.sounds && <Button size="sm" onClick={() => beep('ok')}>Test</Button>}
            <Toggle checked={s.sounds} onChange={(v) => set('sounds', v)} label="Sounds" />
          </div>
        </Row>
      </section>
      <PresetsSection />
      <DataSection />
      <p className="center muted sm mono">Binahex Converter v1.0.0</p>
    </Page>
  );
}
