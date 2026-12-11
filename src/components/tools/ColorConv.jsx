import { useState } from 'react';
import Slider from '../Slider';
import CopyRow from '../CopyRow';
import { parseColor, toHsl } from '../../utils/bits';

const hx = (n) => n.toString(16).padStart(2, '0');

export default function ColorConv() {
  const [inp, setInp] = useState('#3ddc84');
  const rgb = parseColor(inp);
  const setCh = (i, v) => { const c = [...(rgb || [0, 0, 0])]; c[i] = v; setInp('#' + c.map(hx).join('')); };
  const hex = rgb ? '#' + rgb.map(hx).join('').toUpperCase() : '';
  const hsl = rgb ? toHsl(rgb) : null;
  return (
    <section className="card stack">
      <span className="label">Hex color converter</span>
      <input className="inp" value={inp} onChange={(e) => setInp(e.target.value)} placeholder="#3ddc84 or rgb(61, 220, 132)" aria-label="Color" />
      {rgb ? (
        <>
          <div className="swatch" style={{ background: hex }} />
          {['Red', 'Green', 'Blue'].map((n, i) => (
            <Slider key={n} label={n} value={rgb[i]} min={0} max={255} onChange={(v) => setCh(i, v)} />
          ))}
          <div className="stack" style={{ gap: 0 }}>
            <CopyRow label="HEX" value={hex} />
            <CopyRow label="RGB" value={'rgb(' + rgb.join(', ') + ')'} />
            <CopyRow label="HSL" value={'hsl(' + hsl[0] + ', ' + hsl[1] + '%, ' + hsl[2] + '%)'} />
            <CopyRow label="DEC" value={String(rgb[0] * 65536 + rgb[1] * 256 + rgb[2])} />
            <CopyRow label="BIN" value={rgb.map((c) => c.toString(2).padStart(8, '0')).join(' ')} />
          </div>
        </>
      ) : (
        <div className="alert" role="alert">Enter a hex color like #1a2b3c or rgb(26, 43, 60).</div>
      )}
    </section>
  );
}
