import { useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import Segmented from '../Segmented';
import Field from '../Field';
import Button from '../Button';
import CopyRow from '../CopyRow';
import { bytesOf, xorBytes, hexOf, parseHexBytes } from '../../utils/bits';

export default function XorTool() {
  const [mode, setMode] = useState('text'), [inp, setInp] = useState('Hello'), [key, setKey] = useState('key');
  let bytes = null, err = '';
  if (mode === 'text') bytes = bytesOf(inp);
  else { try { bytes = parseHexBytes(inp); } catch (e) { err = e.message; } }
  const out = bytes && key ? xorBytes(bytes, key) : null;
  let text = '';
  if (out && out.length) {
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(out)); } catch { text = ''; }
  }
  const reuse = () => { if (out && out.length) { setMode('hex'); setInp(hexOf(out)); } };
  return (
    <section className="card stack">
      <span className="label">XOR with a key</span>
      <Segmented value={mode} onChange={setMode} options={[{ value: 'text', label: 'Text input' }, { value: 'hex', label: 'Hex bytes' }]} />
      <textarea className="ta" rows={3} value={inp} onChange={(e) => setInp(e.target.value)} spellCheck={false}
        placeholder={mode === 'text' ? 'Text to XOR' : 'Hex bytes like 23 00 15'} aria-label="XOR input" />
      <Field label="Key"><input className="inp" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Key text" aria-label="Key" /></Field>
      {err && <div className="alert" role="alert"><AlertTriangle size={16} style={{ flex: 'none', marginTop: 3 }} /><span>{err}</span></div>}
      {!key && <div className="note">Enter a key to see the result.</div>}
      {out && out.length > 0 && (
        <>
          <div className="stack" style={{ gap: 0 }}>
            <CopyRow label="HEX" value={hexOf(out)} />
            <CopyRow label="TEXT" value={text || '(not valid UTF-8 text)'} />
          </div>
          <Button icon={RefreshCw} onClick={reuse}>Use result as input</Button>
        </>
      )}
      <div className="note">XOR with the same key twice restores the original. Encode text, then press Use result as input to decode it.</div>
    </section>
  );
}
