"use client";

import Form from "next/form";
import { useEffect, useRef } from "react";

export type Filter = { q: string; jenis: string; status: string };

export function LoanFilter({ q, jenis, status }: Filter) {
  const ref = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Samakan isian dengan URL, misalnya setelah tombol kembali atau kartu ringkasan ditekan.
  useEffect(() => {
    for (const input of ref.current!.querySelectorAll("input")) {
      if (input.type === "radio") input.checked = input.value === (input.name === "jenis" ? jenis : status);
      // Jangan menimpa kata yang sedang diketik.
      else if (document.activeElement !== input) input.value = q;
    }
  }, [q, jenis, status]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function submit(delay: number) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => ref.current?.requestSubmit(), delay);
  }

  return (
    <Form
      ref={ref}
      action="/"
      replace
      scroll={false}
      role="search"
      className="grid gap-2 lg:grid-cols-[minmax(0,1fr)_auto_auto]"
    >
      <input
        type="search"
        name="q"
        defaultValue={q}
        maxLength={100}
        autoComplete="off"
        aria-label="Cari nama peminjam atau barang"
        placeholder="Cari nama atau barang"
        className="input lg:min-h-[48px]"
        onChange={() => submit(300)}
      />
      <Pills
        label="Kategori"
        name="jenis"
        value={jenis}
        onChange={() => submit(0)}
        options={[
          ["", "Semua"],
          ["uang", "Hutang"],
          ["barang", "Pinjaman"],
        ]}
      />
      <Pills
        label="Status"
        name="status"
        value={status}
        onChange={() => submit(0)}
        options={[
          ["", "Semua"],
          ["terlambat", "Terlambat"],
          ["aktif", "Aktif"],
          ["selesai", "Selesai"],
        ]}
      />
    </Form>
  );
}

function Pills({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  options: [string, string][];
  onChange: () => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="pills">
      {options.map(([option, text]) => (
        <label key={option} className="pill">
          <input
            type="radio"
            name={name}
            value={option}
            defaultChecked={value === option}
            onChange={onChange}
            className="sr-only"
          />
          {text}
        </label>
      ))}
    </div>
  );
}
