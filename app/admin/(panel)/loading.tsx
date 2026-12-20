/** Shown at once while an admin page loads its data. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading">
      <div className="skel skel-title" />
      <div className="stats">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="skel skel-stat" />
        ))}
      </div>
      <div className="card-box">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="skel skel-row" />
        ))}
      </div>
    </div>
  );
}
