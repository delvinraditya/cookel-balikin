"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Loan } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import qris from "@/public/QRIS.png";

type Payment = Pick<
  Loan,
  "amount" | "lenderName" | "paymentMethod" | "paymentLabel" | "paymentAccount"
>;

export function PayButton({ loan }: { loan: Payment }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn" onClick={() => setOpen(true)}>
        Bayar
      </button>
      {open && <PayCard loan={loan} onClosed={() => setOpen(false)} />}
    </>
  );
}

function PayCard({ loan, onClosed }: { loan: Payment; onClosed: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={ref} className="dialog" aria-labelledby="pay-title" onClose={onClosed}>
      <h2 id="pay-title">
        Bayar {formatRupiah(loan.amount!)} ke {loan.lenderName}
      </h2>
      {loan.paymentMethod === "qris" ? (
        <>
          <Image
            src={qris}
            alt="Kode QRIS untuk pembayaran"
            sizes="(min-width: 30rem) 27rem, 90vw"
            className="my-4 h-auto w-full rounded-control"
          />
          <div className="flex flex-wrap gap-2">
            <a href={qris.src} download="QRIS.png" className="btn btn--primary">
              Unduh QRIS
            </a>
            <CloseButton />
          </div>
        </>
      ) : (
        <Account label={loan.paymentLabel!} account={loan.paymentAccount!} />
      )}
    </dialog>
  );
}

function Account({ label, account }: { label: string; account: string }) {
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(account);
      setMessage("Nomor sudah disalin.");
    } catch {
      setMessage("Belum tersalin. Tekan lama nomornya, lalu pilih salin.");
    }
  }

  return (
    <>
      <p className="mt-4">{label}</p>
      <p className="text-figure font-bold break-all tabular-nums select-all">{account}</p>
      <p role="status" className="mt-1 mb-3 min-h-[1lh] text-sm">
        {message}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn--primary" onClick={copy}>
          Salin nomor
        </button>
        <CloseButton />
      </div>
    </>
  );
}

function CloseButton() {
  return (
    <button type="button" className="btn" onClick={(event) => event.currentTarget.closest("dialog")?.close()}>
      Tutup
    </button>
  );
}
