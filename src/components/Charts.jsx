export function Bars({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="bars" role="img" aria-label="Activity chart">
      {data.map((d, i) => (
        <div className="bar" key={d.label} title={d.label + ': ' + d.value}>
          <div className="bar-t"><i style={{ height: (d.value / max) * 100 + '%', animationDelay: i * 30 + 'ms' }} /></div>
          <span>{d.short}</span>
        </div>
      ))}
    </div>
  );
}
export function HBars({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="hbar">
      {data.map((d) => (
        <div className="hbar-r" key={d.label}>
          <span>{d.label}</span>
          <div className="hbar-t"><i style={{ width: (d.value / max) * 100 + '%' }} /></div>
          <span style={{ textAlign: 'right' }}>{d.value}</span>
        </div>
      ))}
    </div>
  );
}
