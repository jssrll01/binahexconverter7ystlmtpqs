export default function Field({ label, children }) {
  return (
    <div className="fld">
      {label && <span className="label">{label}</span>}
      {children}
    </div>
  );
}
export function Row({ label, hint, children }) {
  return (
    <div className="fld-row">
      <div>
        <div className="sm">{label}</div>
        {hint && <small>{hint}</small>}
      </div>
      {children}
    </div>
  );
}
