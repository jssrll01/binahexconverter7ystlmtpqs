import { tap } from '../utils/feedback';
export default function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={!!checked} aria-label={label} className="tgl" onClick={() => { tap(); onChange(!checked); }}>
      <i />
    </button>
  );
}
