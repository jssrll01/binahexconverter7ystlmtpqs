import { useState } from 'react';
import { ArrowLeftRight, Wrench, History, Settings, Binary } from 'lucide-react';
import Button from './Button';
import { useSettings } from '../hooks/useSettings';

const STEPS = [
  { icon: Binary, t: 'Welcome to Binahex', d: 'Convert text to binary, hex, decimal, octal and base64, and back again. Everything runs offline on your device.' },
  { icon: ArrowLeftRight, t: 'Live conversion', d: 'Type in Convert and the output updates as you go. Swap flips input and output, and decode mode can auto-detect the format.' },
  { icon: Wrench, t: 'Tools', d: 'ASCII table, character inspector, number bases, colors, XOR, bitwise math, checksums, diff, batch and find and replace.' },
  { icon: History, t: 'History and favorites', d: 'Every result is saved locally. Search it, filter by date, and star the ones you want to keep.' },
  { icon: Settings, t: 'Make it yours', d: 'Pick a theme, font, density, digit rain and motion level. Back up your data as JSON anytime.' },
];

export default function Tour() {
  const { set } = useSettings();
  const [i, setI] = useState(0);
  const done = () => set('onboarded', true);
  const S = STEPS[i], I = S.icon, last = i === STEPS.length - 1;
  return (
    <div className="tour" role="dialog" aria-modal="true" aria-label="Welcome tour">
      <div className="tour-c" key={i}>
        <I size={28} style={{ color: 'var(--accent)' }} />
        <h3>{S.t}</h3>
        <p className="muted sm">{S.d}</p>
        <div className="row between">
          <div className="pips">{STEPS.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
          <div className="row" style={{ gap: 'var(--sp-2)' }}>
            {!last && <Button variant="ghost" size="sm" onClick={done}>Skip</Button>}
            {i > 0 && <Button size="sm" onClick={() => setI(i - 1)}>Back</Button>}
            <Button variant="primary" size="sm" onClick={() => (last ? done() : setI(i + 1))}>{last ? 'Get started' : 'Next'}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
