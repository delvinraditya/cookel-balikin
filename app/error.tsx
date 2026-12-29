"use client";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <div role="alert" className="glass mt-4 rounded-panel p-6">
      <h1>Catatannya belum bisa dibuka</h1>
      <p className="mt-2 mb-4 max-w-[52ch]">
        Datanya gagal diambil. Isi catatan tidak berubah, jadi coba muat lagi sebentar lagi.
      </p>
      <button type="button" className="btn" onClick={() => retry()}>
        Coba lagi
      </button>
    </div>
  );
}
