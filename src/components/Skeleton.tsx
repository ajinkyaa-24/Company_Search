// Grey outlines shaped like result cards, shown while the first results load.
export function Skeleton() {
  return (
    <div aria-hidden="true" className="skeleton space-y-3">
      {[1, 2, 3].map((card) => (
        <div key={card} className="panel space-y-5">
          <div className="shimmer h-6 w-2/3 rounded" />
          <div className="shimmer h-4 w-full rounded" />
          <div className="shimmer h-4 w-1/2 rounded" />
        </div>
      ))}
    </div>
  );
}
