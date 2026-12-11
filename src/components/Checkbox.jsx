import { Check } from 'lucide-react';
import { tap } from '../utils/feedback';
export default function Checkbox({ checked, onChange, label }) {
  return (
    <button type="button" role="checkbox" aria-checked={!!checked} aria-label={label} className="cb" onClick={() => { tap(); onChange(!checked); }}>
      <Check size={14} strokeWidth={3} />
    </button>
  );
}
