"use client";

import { deleteBorrower, saveBorrower } from "@/app/actions";
import type { Borrower } from "@/lib/data";
import { Field, FormDialog } from "./form-dialog";

export function BorrowerForm({ borrower }: { borrower?: Borrower }) {
  return (
    <FormDialog
      trigger={borrower ? "Ubah" : "Tambah peminjam"}
      triggerClass={borrower ? "link" : "btn btn--primary"}
      title={borrower ? "Ubah peminjam" : "Tambah peminjam"}
      submitLabel="Simpan"
      action={saveBorrower.bind(null, borrower?.id ?? null)}
    >
      {(errors) => (
        <>
          <Field label="Nama" name="name" errors={errors}>
            {(props) => (
              <input {...props} autoComplete="off" aria-required defaultValue={borrower?.name ?? ""} />
            )}
          </Field>
          <Field label="Kontak" name="contact" errors={errors} optional>
            {(props) => <input {...props} autoComplete="off" defaultValue={borrower?.contact ?? ""} />}
          </Field>
          <Field label="Catatan" name="note" errors={errors} optional>
            {(props) => <textarea {...props} defaultValue={borrower?.note ?? ""} />}
          </Field>
          <p className="text-sm text-muted">Kontak dan catatan hanya terlihat olehmu.</p>
        </>
      )}
    </FormDialog>
  );
}

export function DeleteBorrower({ id, name }: { id: number; name: string }) {
  return (
    <FormDialog
      trigger="Hapus"
      title={`Hapus ${name}?`}
      submitLabel="Ya, hapus"
      action={() => deleteBorrower(id)}
    >
      <p>Peminjam yang sudah dihapus tidak bisa dikembalikan.</p>
    </FormDialog>
  );
}
