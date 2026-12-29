"use client";

import Form from "next/form";
import { useEffect, useRef } from "react";

export type Filter = { q: string; jenis: string; status: string };

export function LoanFilter({ q, jenis, status }: Filter) {
  const ref = useRef<HTMLFormElement>(null);

  // Samakan isian dengan URL, misalnya setelah tombol kembali atau "Hapus filter".
  useEffect(() => {
    const fields = ref.current!.elements as unknown as Record<string, HTMLInputElement>;
    fields.q.value = q;
    fields.jenis.value = jenis;
    fields.status.value = status;
  }, [q, jenis, status]);

  const submit = () => ref.current!.requestSubmit();

  return (
    <Form ref={ref} action="/" role="search" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <div className="col-span-2 flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          maxLength={100}
          aria-label="Cari nama peminjam atau barang"
          placeholder="Nama atau barang"
          className="input"
        />
        <button type="submit" className="btn">
          Cari
        </button>
      </div>
      <select name="jenis" defaultValue={jenis} onChange={submit} aria-label="Kategori" className="input">
        <option value="">Semua kategori</option>
        <option value="uang">Hutang (uang)</option>
        <option value="barang">Pinjaman (barang)</option>
      </select>
      <select name="status" defaultValue={status} onChange={submit} aria-label="Status" className="input">
        <option value="">Semua status</option>
        <option value="terlambat">Terlambat</option>
        <option value="aktif">Aktif</option>
        <option value="selesai">Selesai</option>
      </select>
    </Form>
  );
}
