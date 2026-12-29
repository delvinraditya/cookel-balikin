export type Status = "terlambat" | "aktif" | "selesai";

export const CATEGORY = { uang: "Hutang", barang: "Pinjaman" } as const;

// Tanggal disimpan sebagai "YYYY-MM-DD", jadi bisa dibandingkan sebagai teks.
export function todayInJakarta(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(now);
}

export function loanStatus(
  loan: { dueAt: string | null; returnedAt: string | null },
  today: string,
): Status {
  if (loan.returnedAt) return "selesai";
  return loan.dueAt && loan.dueAt < today ? "terlambat" : "aktif";
}

export function daysBetween(from: string, to: string) {
  return (Date.parse(to) - Date.parse(from)) / 86_400_000;
}

export function formatRupiah(amount: number) {
  return `Rp${amount.toLocaleString("id-ID")}`;
}

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(date: string) {
  return dateFormat.format(new Date(date));
}
