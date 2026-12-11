import { useState, useMemo, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ArrowLeftRight, Copy, ClipboardPaste, Trash2, Undo2, Redo2, Star, Share2, Upload, Code2,
  SlidersHorizontal, AlertTriangle, Terminal, Info, Save,
} from 'lucide-react';
import Page from '../components/Page';
import Button from '../components/Button';
import Select from '../components/Select';
import Segmented from '../components/Segmented';
import Toggle from '../components/Toggle';
import Modal from '../components/Modal';
import Field, { Row } from '../components/Field';
import CountUp from '../components/CountUp';
import { EmptyState } from '../components/StateViews';
import { useSettings } from '../hooks/useSettings';
import { useToast } from '../hooks/useToast';
import useUndo from '../hooks/useUndo';
import useDebounce from '../hooks/useDebounce';
import useShortcuts from '../hooks/useShortcuts';
import useData from '../hooks/useData';
import { encode, decode, detect, measure, FORMATS, fmtLabel } from '../utils/convert';
import { load, save } from '../utils/storage';
import { readShare, clearHash, copyText, shareUrl, makeShareLink } from '../utils/share';
import { download, toCsv } from '../utils/file';
import { snippet, LANGS } from '../utils/snippets';
import { addHistory, recordUse, getFavorites, toggleFavorite, getPresets, addPreset, dayKey } from '../utils/store';

const FMT = FORMATS.map((f) => ({ value: f.id, label: f.label }));
const WIDTHS = [7, 8, 16, 32].map((w) => ({ value: w, label: w + ' bit' }));
const SEPS = [
  { value: 'space', label: 'Space' }, { value: 'comma', label: 'Comma' },
  { value: 'none', label: 'None' }, { value: 'newline', label: 'New line' },
];

export default function Convert() {
  const { s, set } = useSettings();
  const toast = useToast();
  const loc = useLocation();

  const init = useMemo(() => {
    const sh = readShare();
    const st = loc.state || {};
    const dr = s.autoSaveDraft ? load('draft', null) : null;
    return {
      input: (sh && sh.i) ?? st.input ?? (dr && dr.input) ?? '',
      mode: (sh && sh.m) || st.mode || (dr && dr.mode) || 'encode',
      format: (sh && sh.f) || st.format || (dr && dr.o && dr.o.format) || s.defaultFormat,
      o: dr && dr.o,
    };
  }, []);
  useEffect(() => { if (readShare()) clearHash(); }, []);

  const u = useUndo(init.input);
  const [mode, setMode] = useState(init.mode);
  const [o, setO] = useState({
    format: s.defaultFormat, width: s.defaultWidth, little: s.defaultEndian === 'little', group: s.defaultGroup,
    sep: s.defaultSeparator, upper: s.defaultUpper, prefix: s.defaultPrefix, ...(init.o || {}), format: init.format,
  });
  const [opts, setOpts] = useState(false), [codeOpen, setCodeOpen] = useState(false);
  const [lang, setLang] = useState('js'), [drag, setDrag] = useState(false);
  const fileRef = useRef(null), inRef = useRef(null);

  const input = u.value;
  const det = mode === 'decode' && s.autoDetect ? detect(input) : null;
  const eff = det ? { ...o, format: det } : o;
  const sig = JSON.stringify([mode, input, eff]);
  const res = useMemo(() => (mode === 'encode' ? encode(input, eff) : decode(input, eff)), [sig]);
  const src = mode === 'encode' ? input : res.out;
  const m = useMemo(() => measure(src), [src]);
  const favs = useData(getFavorites);
  const presets = useData(getPresets);
  const isFav = favs.some((f) => f.input === input && f.mode === mode && f.format === eff.format);
  const f1 = (k, v) => setO((p) => ({ ...p, [k]: v }));
  const optsSnap = { width: eff.width, little: eff.little, group: eff.group, sep: eff.sep, upper: eff.upper, prefix: eff.prefix };

  const initSig = useRef(sig);
  const ds = useDebounce(sig, 500);
  const hs = useDebounce(sig, 1200);
  useEffect(() => { if (s.autoSaveDraft) save('draft', { input, mode, o }); }, [ds]);
  useEffect(() => {
    if (hs === initSig.current || !input || res.error || !res.out) return;
    addHistory({ input, output: res.out, mode, format: eff.format, opts: optsSnap });
    recordUse({ mode, format: eff.format, chars: m.chars, bytes: m.bytes });
  }, [hs]);

  const copy = async () => {
    if (!res.out) return toast('Nothing to copy yet', { type: 'info' });
    toast((await copyText(res.out)) ? 'Copied to clipboard' : 'Copy failed', { type: 'ok' });
  };
  const paste = async () => {
    try { u.set(await navigator.clipboard.readText(), false); toast('Pasted'); }
    catch { toast('Clipboard access was blocked', { type: 'error' }); }
  };
  const clear = () => { if (!input) return; u.set('', false); if (inRef.current) inRef.current.focus(); };
  const swap = () => {
    if (!res.out || res.error) return toast('Nothing to swap yet', { type: 'info' });
    const nf = eff.format;
    u.set(res.out, false);
    setMode(mode === 'encode' ? 'decode' : 'encode');
    setO((p) => ({ ...p, format: nf }));
  };
  const fav = () => {
    if (!res.out) return toast('Nothing to save yet', { type: 'info' });
    const added = toggleFavorite({ input, output: res.out, mode, format: eff.format, opts: optsSnap });
    toast(added ? 'Saved to favorites' : 'Removed from favorites', { type: 'info' });
  };
  const share = async () => {
    if (!input) return toast('Nothing to share yet', { type: 'info' });
    const r = await shareUrl(makeShareLink({ i: input, m: mode, f: eff.format }), 'Binahex Converter');
    if (r === 'cancel') return;
    toast(r === 'shared' ? 'Shared' : r === 'copied' ? 'Link copied' : 'Share failed', { type: r === 'fail' ? 'error' : 'ok' });
  };
  const importFile = async (f) => {
    if (!f) return;
    if (f.size > 1e6) return toast('File is larger than 1 MB', { type: 'error' });
    try { u.set(await f.text(), false); toast('Imported ' + f.name); }
    catch { toast('Could not read that file', { type: 'error' }); }
  };
  const exp = (kind) => {
    if (!res.out) return toast('Nothing to export yet', { type: 'info' });
    const base = 'binahex-' + dayKey();
    if (kind === 'txt') download(base + '.txt', res.out, 'text/plain');
    if (kind === 'json') download(base + '.json', JSON.stringify({ mode, format: eff.format, input, output: res.out, options: optsSnap, exported: new Date().toISOString() }, null, 2), 'application/json');
    if (kind === 'csv') download(base + '.csv', toCsv(src), 'text/csv');
    toast('Exported ' + kind.toUpperCase());
  };
  const savePreset = () => {
    addPreset({ name: eff.format.toUpperCase() + ' ' + eff.width + '-bit ' + (eff.sep === 'comma' ? 'csv' : eff.sep), o: { format: eff.format, ...optsSnap } });
    toast('Preset saved');
  };
  const dz = {
    onDragOver: (e) => { e.preventDefault(); setDrag(true); },
    onDragLeave: () => setDrag(false),
    onDrop: (e) => { e.preventDefault(); setDrag(false); importFile(e.dataTransfer.files && e.dataTransfer.files[0]); },
  };

  useShortcuts({
    'ctrl+enter': copy, 'alt+s': swap, 'alt+x': clear,
    'alt+m': () => setMode((x) => (x === 'encode' ? 'decode' : 'encode')),
    'ctrl+z': u.undo, 'ctrl+y': u.redo, 'ctrl+shift+z': u.redo,
  });

  const bin = eff.format === 'binary', hex = eff.format === 'hex', b64 = eff.format === 'base64';

  return (
    <Page cards={3}>
      <div className="stack">
        <div className="row between">
          <h1 className="h1">Convert</h1>
          {det && <span className="chip">Detected {det.toUpperCase()}</span>}
        </div>
        <Segmented value={mode} onChange={setMode} options={[{ value: 'encode', label: 'Text to code' }, { value: 'decode', label: 'Code to text' }]} />
      </div>

      <section className={'card stack' + (drag ? ' drop' : '')} {...dz}>
        <span className="label">{mode === 'encode' ? 'Text input' : 'Encoded input - ' + fmtLabel(eff.format)}</span>
        <textarea ref={inRef} className="ta" rows={5} value={input} spellCheck={false} autoCapitalize="off" autoCorrect="off"
          placeholder={mode === 'encode' ? 'Type or drop a .txt file here...' : 'Paste binary, hex, decimal, octal or base64...'}
          onChange={(e) => u.set(e.target.value)} />
        <div className="row wrap">
          <Button icon={ClipboardPaste} onClick={paste}>Paste</Button>
          <Button icon={Upload} onClick={() => fileRef.current.click()}>Import</Button>
          <span className="grow" />
          <Button iconOnly icon={Undo2} label="Undo" disabled={!u.canUndo} onClick={u.undo} />
          <Button iconOnly icon={Redo2} label="Redo" disabled={!u.canRedo} onClick={u.redo} />
          <Button iconOnly icon={Trash2} label="Clear" onClick={clear} />
        </div>
        <input ref={fileRef} type="file" accept=".txt,text/plain" hidden onChange={(e) => { importFile(e.target.files[0]); e.target.value = ''; }} />
      </section>

      <div className="center">
        <Button variant="primary" icon={ArrowLeftRight} onClick={swap}>Swap input and output</Button>
      </div>

      <section className="card stack">
        <div className="row between">
          <span className="label">{mode === 'encode' ? fmtLabel(eff.format) + ' output' : 'Text output'}</span>
          <div className="row" style={{ gap: 'var(--sp-1)' }}>
            <Button variant="ghost" iconOnly icon={Star} label={isFav ? 'Remove favorite' : 'Add favorite'} onClick={fav} style={isFav ? { color: 'var(--accent)' } : null} />
            <Button variant="ghost" iconOnly icon={Share2} label="Share link" onClick={share} />
            <Button variant="ghost" iconOnly icon={Code2} label="Code snippet" onClick={() => setCodeOpen(true)} />
          </div>
        </div>
        {res.error ? (
          <div className="alert" role="alert"><AlertTriangle size={16} style={{ flex: 'none', marginTop: 3 }} /><span>{res.error}</span></div>
        ) : res.out ? (
          <div className="out selectable live" aria-live="polite">{res.out}</div>
        ) : (
          <EmptyState small icon={Terminal} title="Waiting for input" text="Output appears live as you type." />
        )}
        {res.note && <div className="note"><Info size={16} style={{ flex: 'none', marginTop: 3 }} /><span>{res.note}</span></div>}
        {res.warn && <div className="note"><AlertTriangle size={16} style={{ flex: 'none', marginTop: 3 }} /><span>{res.warn}</span></div>}
        <div className="row wrap">
          <Button variant="primary" icon={Copy} onClick={copy}>Copy</Button>
          <span className="grow" />
          <Button size="sm" onClick={() => exp('txt')}>TXT</Button>
          <Button size="sm" onClick={() => exp('json')}>JSON</Button>
          <Button size="sm" onClick={() => exp('csv')}>CSV</Button>
        </div>
      </section>

      <section className="stats">
        <div className="stat"><b><CountUp value={m.chars} /></b><span className="label">Chars</span></div>
        <div className="stat"><b><CountUp value={m.bytes} /></b><span className="label">Bytes</span></div>
        <div className="stat"><b><CountUp value={m.bits} /></b><span className="label">Bits</span></div>
      </section>

      <section className="card stack">
        <div className="row between">
          <span className="label">Options</span>
          <Button size="sm" icon={SlidersHorizontal} onClick={() => setOpts(!opts)}>{opts ? 'Hide' : 'Show'}</Button>
        </div>
        {opts && (
          <div className="stack enter">
            <Field label="Preset">
              <div className="row">
                <div className="grow">
                  <Select value="" label="Apply preset" options={[{ value: '', label: 'Apply a preset' }, ...presets.map((p) => ({ value: p.id, label: p.name }))]}
                    onChange={(id) => { const p = presets.find((x) => x.id === id); if (p) { setO((prev) => ({ ...prev, ...p.o })); toast('Preset applied', { type: 'info' }); } }} />
                </div>
                <Button iconOnly icon={Save} label="Save current as preset" onClick={savePreset} />
              </div>
            </Field>
            <Field label={mode === 'encode' ? 'Output format' : 'Input format'}>
              <Select value={eff.format} options={FMT} onChange={(v) => f1('format', v)} label="Format" />
            </Field>
            {mode === 'decode' && (
              <Row label="Auto-detect format" hint="Guess the format from the input">
                <Toggle checked={s.autoDetect} onChange={(v) => set('autoDetect', v)} label="Auto-detect" />
              </Row>
            )}
            {!b64 && (
              <>
                <Field label="Bit width"><Select value={o.width} options={WIDTHS} onChange={(v) => f1('width', v)} label="Bit width" /></Field>
                <Field label="Byte order">
                  <Segmented value={o.little} onChange={(v) => f1('little', v)} options={[{ value: false, label: 'Big-endian' }, { value: true, label: 'Little-endian' }]} />
                </Field>
                {mode === 'encode' && <Field label="Separator"><Select value={o.sep} options={SEPS} onChange={(v) => f1('sep', v)} label="Separator" /></Field>}
                {mode === 'encode' && bin && (
                  <Field label="Bit grouping">
                    <Segmented value={o.group} onChange={(v) => f1('group', v)} options={[{ value: 0, label: 'Off' }, { value: 4, label: '4 bits' }, { value: 8, label: '8 bits' }]} />
                  </Field>
                )}
                {mode === 'encode' && hex && (
                  <Row label="Uppercase hex"><Toggle checked={o.upper} onChange={(v) => f1('upper', v)} label="Uppercase" /></Row>
                )}
                {mode === 'encode' && eff.format !== 'decimal' && (
                  <Row label="Prefix" hint="0b, 0x or 0o"><Toggle checked={o.prefix} onChange={(v) => f1('prefix', v)} label="Prefix" /></Row>
                )}
              </>
            )}
          </div>
        )}
      </section>

      <Modal open={codeOpen} onClose={() => setCodeOpen(false)} title="Copy as code"
        footer={<Button variant="primary" icon={Copy} onClick={async () => toast((await copyText(snippet(lang, src))) ? 'Snippet copied' : 'Copy failed')}>Copy snippet</Button>}>
        <Segmented value={lang} onChange={setLang} options={LANGS} />
        <pre className="code selectable">{snippet(lang, src)}</pre>
      </Modal>
    </Page>
  );
}
