export default function BitGrid({ bits, onToggle }) {
  const arr = bits.split('');
  const groups = [];
  for (let i = 0; i < arr.length; i += 4) groups.push(arr.slice(i, i + 4).map((b, j) => [b, i + j]));
  return (
    <div className="bits">
      {groups.map((g, gi) => (
        <div className="bits-g" key={gi}>
          {g.map(([b, idx]) => {
            const cls = 'bit flip' + (b === '1' ? ' on' : '');
            return onToggle ? (
              <button key={idx + b} type="button" className={cls} aria-label={'Bit ' + idx + ' is ' + b} onClick={() => onToggle(idx)}>{b}</button>
            ) : (
              <span key={idx + b} className={cls}>{b}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
