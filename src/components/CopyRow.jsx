import { Copy } from 'lucide-react';
import Button from './Button';
import { useToast } from '../hooks/useToast';
import { copyText } from '../utils/share';

export function useCopy() {
  const toast = useToast();
  return async (text, what = 'Copied') => {
    if (!text) return toast('Nothing to copy yet', { type: 'info' });
    if (await copyText(text)) toast(what);
    else toast('Copy failed', { type: 'error' });
  };
}
export default function CopyRow({ label, value }) {
  const copy = useCopy();
  return (
    <div className="row" style={{ alignItems: 'flex-start' }}>
      <span className="label" style={{ width: '3.4rem', flex: 'none', paddingTop: 12 }}>{label}</span>
      <div className="grow mono sm selectable" style={{ wordBreak: 'break-all', paddingTop: 10, minWidth: 0 }}>{value || '-'}</div>
      <Button variant="ghost" iconOnly icon={Copy} label={'Copy ' + label} onClick={() => copy(value, label + ' copied')} />
    </div>
  );
}
