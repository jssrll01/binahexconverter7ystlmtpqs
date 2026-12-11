import { fmtLabel } from '../utils/convert';
import { timeAgo } from '../utils/format';

export default function EntryRow({ e, onOpen, children }) {
  return (
    <div className="li">
      <button type="button" className="li-t" style={{ textAlign: 'left', display: 'block' }} onClick={onOpen} aria-label={'Open ' + (e.label || e.input)}>
        <b>{e.label || e.input}</b>
        <span className="mono">{e.output}</span>
        <span>{e.pinned ? 'Pinned - ' : ''}{e.mode === 'encode' ? 'Encode' : 'Decode'} - {fmtLabel(e.format)} - {timeAgo(e.ts)}</span>
      </button>
      {children}
    </div>
  );
}
