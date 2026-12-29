export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Memuat catatan…</span>
      <div className="skeleton min-h-[50svh] rounded-panel" />
      <div className="skeleton mt-6 h-12" />
      <div className="cards mt-8">
        {[0, 1, 2, 3].map((card) => (
          <div key={card} className="skeleton h-40 rounded-card" />
        ))}
      </div>
    </div>
  );
}
