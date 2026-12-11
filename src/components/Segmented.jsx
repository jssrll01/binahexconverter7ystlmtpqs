import { tap } from '../utils/feedback';
export default function Segmented({ value, options, onChange }) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div className="seg" role="tablist" style={{ '--n': options.length, '--i': i }}>
      <span className="seg-ind" />
      {options.map((o) => (
        <button key={String(o.value)} type="button" role="tab" aria-selected={o.value === value} onClick={() => { tap(); onChange(o.value); }}>
          {o.icon}{o.label}
        </button>
      ))}
    </div>
  );
}
