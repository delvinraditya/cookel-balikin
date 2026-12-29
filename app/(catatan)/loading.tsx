export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Memuat catatan…</span>
      <div className="h-8 w-56 rounded-control bg-paper-3" />
      <div className="mt-6 h-11 rounded-control bg-paper-3" />
      <div className="mt-8 border-t border-ink">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="flex flex-col gap-2 border-b border-rule py-4">
            <div className="h-5 w-40 rounded-control bg-paper-3" />
            <div className="h-4 w-64 max-w-full rounded-control bg-paper-3" />
          </div>
        ))}
      </div>
    </div>
  );
}
