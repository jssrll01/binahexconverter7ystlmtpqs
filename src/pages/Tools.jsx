import { useState } from 'react';
import { Table, ScanSearch, Grid3x3, Calculator, Palette, Binary, KeyRound, ShieldCheck, GitCompare, ListOrdered, Replace as ReplaceIcon } from 'lucide-react';
import Page from '../components/Page';
import Ascii from '../components/tools/Ascii';
import Inspect from '../components/tools/Inspect';
import BitsTool from '../components/tools/BitsTool';
import NumberConv from '../components/tools/NumberConv';
import ColorConv from '../components/tools/ColorConv';
import Bitwise from '../components/tools/Bitwise';
import XorTool from '../components/tools/XorTool';
import Checks from '../components/tools/Checks';
import Diff from '../components/tools/Diff';
import Batch from '../components/tools/Batch';
import Replace from '../components/tools/Replace';
import { load, save } from '../utils/storage';
import { tap } from '../utils/feedback';

const TOOLS = [
  { id: 'ascii', name: 'ASCII', icon: Table, C: Ascii },
  { id: 'inspect', name: 'Inspector', icon: ScanSearch, C: Inspect },
  { id: 'bits', name: 'Bit grid', icon: Grid3x3, C: BitsTool },
  { id: 'number', name: 'Bases', icon: Calculator, C: NumberConv },
  { id: 'color', name: 'Color', icon: Palette, C: ColorConv },
  { id: 'bitwise', name: 'Bitwise', icon: Binary, C: Bitwise },
  { id: 'xor', name: 'XOR', icon: KeyRound, C: XorTool },
  { id: 'check', name: 'Checksum', icon: ShieldCheck, C: Checks },
  { id: 'diff', name: 'Diff', icon: GitCompare, C: Diff },
  { id: 'batch', name: 'Batch', icon: ListOrdered, C: Batch },
  { id: 'replace', name: 'Replace', icon: ReplaceIcon, C: Replace },
];

export default function Tools() {
  const [t, setT] = useState(() => load('toolTab', 'ascii'));
  const cur = TOOLS.find((x) => x.id === t) || TOOLS[0], C = cur.C;
  const pick = (id) => { tap(); setT(id); save('toolTab', id); };
  return (
    <Page cards={2}>
      <div className="stack">
        <h1 className="h1">Tools</h1>
        <p className="muted sm">Bits, bytes and everything in between.</p>
      </div>
      <div className="tabs" role="tablist" aria-label="Tools">
        {TOOLS.map((x) => {
          const I = x.icon;
          return (
            <button key={x.id} type="button" role="tab" className="tab" aria-selected={x.id === cur.id} onClick={() => pick(x.id)}>
              <I size={14} />{x.name}
            </button>
          );
        })}
      </div>
      <div key={cur.id} className="stack enter"><C /></div>
    </Page>
  );
}
