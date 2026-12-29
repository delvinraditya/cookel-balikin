"use client";

import { createContext, type ReactNode, useContext, useState, useTransition } from "react";
import { deleteLoan, saveLoan, setReturned } from "@/app/actions";
import type { Loan } from "@/lib/data";
import { CATEGORY } from "@/lib/format";
import { Field, FormDialog, orOffline } from "./form-dialog";
import { TypeIcon } from "./type-icon";

type BorrowerOption = { id: number; name: string; contact?: string | null };

export function LoanForm({
  loan,
  borrowers,
  today,
}: {
  loan?: Loan;
  borrowers: BorrowerOption[];
  today: string;
}) {
  return (
    <FormDialog
      trigger={loan ? "Ubah" : "Catat pinjaman"}
      triggerClass={loan ? "link" : "btn btn--primary"}
      title={loan ? "Ubah pinjaman" : "Catat pinjaman baru"}
      submitLabel="Simpan"
      action={saveLoan.bind(null, loan?.id ?? null)}
    >
      {(errors) => <LoanFields loan={loan} borrowers={borrowers} today={today} errors={errors} />}
    </FormDialog>
  );
}

function formatDigits(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 10);
  return digits && Number(digits).toLocaleString("id-ID");
}

// Kontak bebas isinya, jadi hanya dipakai kalau berupa nomor HP. +62 disamakan menjadi 0.
function phoneNumber(contact?: string | null) {
  const digits = (contact ?? "").replace(/[\s().-]/g, "").replace(/^\+?62/, "0");
  return /^0\d{8,14}$/.test(digits) ? digits : "";
}

function LoanFields({
  loan,
  borrowers,
  today,
  errors,
}: {
  loan?: Loan;
  borrowers: BorrowerOption[];
  today: string;
  errors?: Record<string, string[] | undefined>;
}) {
  const [type, setType] = useState(loan?.type ?? "uang");
  const [lender, setLender] = useState(loan?.lenderName ?? "");
  const [payment, setPayment] = useState<string>(loan?.paymentMethod ?? "label");
  const [paymentLabel, setPaymentLabel] = useState(loan?.paymentLabel ?? "GoPay");
  const [account, setAccount] = useState(loan?.paymentAccount ?? "");
  const [amount, setAmount] = useState(loan?.amount?.toLocaleString("id-ID") ?? "");
  const [itemValue, setItemValue] = useState(loan?.itemValue?.toLocaleString("id-ID") ?? "");
  const lenderListed = borrowers.some((borrower) => borrower.name === lender);

  // Pembayaran default ke GoPay milik pemberi pinjaman, masih bisa diganti.
  function pickLender(name: string) {
    setLender(name);
    setPayment("label");
    setPaymentLabel("GoPay");
    setAccount(phoneNumber(borrowers.find((borrower) => borrower.name === name)?.contact));
  }

  return (
    <>
      <Field label="Siapa yang meminjam" name="borrowerId" errors={errors}>
        {(props) => (
          <select {...props} defaultValue={loan?.borrowerId ?? ""} aria-required>
            <option value="" disabled>
              Pilih peminjam
            </option>
            {borrowers.map((borrower) => (
              <option key={borrower.id} value={borrower.id}>
                {borrower.name}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field label="Pemberi pinjaman" name="lenderName" errors={errors}>
        {(props) =>
          type === "uang" ? (
            <select
              {...props}
              aria-required
              value={lender}
              onChange={(event) => pickLender(event.target.value)}
            >
              <option value="" disabled>
                Pilih pemberi pinjaman
              </option>
              {lender && !lenderListed && <option value={lender}>{lender}</option>}
              {borrowers.map((borrower) => (
                <option key={borrower.id} value={borrower.name}>
                  {borrower.name}
                </option>
              ))}
            </select>
          ) : (
            <input
              {...props}
              autoComplete="off"
              aria-required
              value={lender}
              onChange={(event) => pickLender(event.target.value)}
            />
          )
        }
      </Field>

      <fieldset className="mb-6">
        <legend className="mb-1 text-sm font-semibold">Kategori</legend>
        <div className="flex gap-2">
          {(["uang", "barang"] as const).map((option) => (
            <label key={option} className="choice">
              <input
                type="radio"
                name="type"
                value={option}
                checked={type === option}
                onChange={() => setType(option)}
                className="sr-only"
              />
              <TypeIcon type={option} />
              <span className="py-1 leading-tight">
                {CATEGORY[option]}
                <span className="block text-sm font-normal">{option}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {type === "uang" ? (
        <>
          <Field label="Nominal (rupiah)" name="amount" errors={errors}>
            {(props) => (
              <input
                {...props}
                inputMode="numeric"
                autoComplete="off"
                placeholder="150.000"
                aria-required
                value={amount}
                onChange={(event) => setAmount(formatDigits(event.target.value))}
              />
            )}
          </Field>
          <fieldset className="mb-6">
            <legend className="mb-1 text-sm font-semibold">Cara bayar</legend>
            <div className="flex gap-2">
              {[
                ["label", "Label"],
                ["qris", "QRIS"],
              ].map(([value, text]) => (
                <label key={value} className="choice text-sm">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={value}
                    checked={payment === value}
                    onChange={() => setPayment(value)}
                    className="sr-only"
                  />
                  {text}
                </label>
              ))}
            </div>
            {payment === "qris" && (
              <p className="mt-2 text-sm text-ink-2">Tombol Bayar akan menampilkan gambar QRIS.</p>
            )}
          </fieldset>
          {payment === "label" && (
            <>
              <Field label="Bank atau e-wallet" name="paymentLabel" errors={errors}>
                {(props) => (
                  <input
                    {...props}
                    autoComplete="off"
                    aria-required
                    placeholder="BCA a.n. Andi"
                    value={paymentLabel}
                    onChange={(event) => setPaymentLabel(event.target.value)}
                  />
                )}
              </Field>
              <Field label="Nomor rekening atau HP" name="paymentAccount" errors={errors}>
                {(props) => (
                  <input
                    {...props}
                    inputMode="numeric"
                    autoComplete="off"
                    aria-required
                    value={account}
                    onChange={(event) => setAccount(event.target.value)}
                  />
                )}
              </Field>
              {lenderListed && !account && (
                <p className="mb-6 text-sm text-ink-2">
                  Kontak {lender} belum berisi nomor HP. Isi nomornya di sini, atau pilih QRIS.
                </p>
              )}
            </>
          )}
        </>
      ) : (
        <>
          <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-2">
            <Field label="Nama barang" name="itemName" errors={errors}>
              {(props) => (
                <input {...props} autoComplete="off" aria-required defaultValue={loan?.itemName ?? ""} />
              )}
            </Field>
            <Field label="Jumlah" name="quantity" errors={errors}>
              {(props) => (
                <input {...props} type="number" min={1} aria-required defaultValue={loan?.quantity ?? 1} />
              )}
            </Field>
          </div>
          <Field label="Nilai total barang, rupiah" name="itemValue" errors={errors} optional>
            {(props) => (
              <input
                {...props}
                inputMode="numeric"
                autoComplete="off"
                placeholder="150.000"
                value={itemValue}
                onChange={(event) => setItemValue(formatDigits(event.target.value))}
              />
            )}
          </Field>
        </>
      )}

      <div className="grid gap-x-2 sm:grid-cols-2">
        <Field label="Tanggal pinjam" name="loanedAt" errors={errors}>
          {(props) => <input {...props} type="date" aria-required defaultValue={loan?.loanedAt ?? today} />}
        </Field>
        <Field label="Jatuh tempo" name="dueAt" errors={errors} optional>
          {(props) => <input {...props} type="date" defaultValue={loan?.dueAt ?? ""} />}
        </Field>
      </div>

      <Field label="Catatan" name="note" errors={errors} optional>
        {(props) => <textarea {...props} defaultValue={loan?.note ?? ""} />}
      </Field>
    </>
  );
}

export function DeleteLoan({ id, label }: { id: number; label: string }) {
  return (
    <FormDialog
      trigger="Hapus"
      title="Hapus catatan ini?"
      submitLabel="Ya, hapus"
      action={() => deleteLoan(id)}
    >
      <p>{label}. Catatan yang sudah dihapus tidak bisa dikembalikan.</p>
    </FormDialog>
  );
}

type Marked = { id: number; label: string; error?: string };
const ReturnContext = createContext<(loan: Marked, returned: boolean) => Promise<void>>(async () => {});

// Baris yang ditandai langsung pindah tempat, jadi tombol batalnya muncul di bawah layar.
export function ReturnProvider({ children }: { children: ReactNode }) {
  const [last, setLast] = useState<Marked | null>(null);
  const [pending, startTransition] = useTransition();

  async function mark(loan: Marked, returned: boolean) {
    const result = await orOffline(setReturned(loan.id, returned));
    if (!result.ok) setLast({ ...loan, error: result.message });
    else setLast(returned ? loan : null);
  }

  return (
    <ReturnContext value={mark}>
      {children}
      <div role="status" className="fixed inset-x-4 bottom-4 z-(--z-toast) mx-auto max-w-lg">
        {last && (
          <div className="flex flex-wrap items-center gap-x-4 rounded-card border border-edge-2 bg-glass-solid px-4 py-1 shadow-glass backdrop-blur-xl">
            <p className="min-w-0 flex-1 basis-40 py-2 text-sm">
              {last.error ?? `${last.label} sudah ditandai kembali.`}
            </p>
            {!last.error && (
              <button
                autoFocus
                type="button"
                disabled={pending}
                className="link"
                onClick={() => startTransition(() => mark(last, false))}
              >
                Batalkan
              </button>
            )}
            <button
              type="button"
              className="link"
              onClick={() => setLast(null)}
            >
              Tutup
            </button>
          </div>
        )}
      </div>
    </ReturnContext>
  );
}

export function ReturnButton({ id, label, returned }: { id: number; label: string; returned: boolean }) {
  const mark = useContext(ReturnContext);
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      className={returned ? "link" : "btn"}
      disabled={pending}
      aria-busy={pending}
      onClick={() => startTransition(() => mark({ id, label }, !returned))}
    >
      {returned ? "Batal tandai kembali" : "Tandai kembali"}
    </button>
  );
}
