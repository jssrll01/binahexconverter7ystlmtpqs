export const Skeleton = ({ w = '100%', h = '1rem', r, className = '' }) => (
  <div className={'sk ' + className} style={{ width: w, height: h, borderRadius: r }} />
);
export function PageSkeleton({ cards = 3 }) {
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <Skeleton h="2rem" w="55%" />
      <Skeleton h="1rem" w="80%" />
      {Array.from({ length: cards }).map((_, i) => (
        <div className="card" key={i}>
          <Skeleton h="0.9rem" w="35%" />
          <div style={{ height: 12 }} />
          <Skeleton h="5rem" />
        </div>
      ))}
    </div>
  );
}
