import Image from "next/image";
import Link from "next/link";
import balikinImage from "@/public/balikin.jpeg";
import { DeleteLoan, LoanForm, ReturnButton, ReturnProvider } from "@/components/loan-controls";
import { LoanFilter } from "@/components/loan-filter";
import { PayButton } from "@/components/pay-button";
import { TypeIcon } from "@/components/type-icon";
import { type Borrower, getBorrowers, getLoans, type Loan, outstanding } from "@/lib/data";
import {
  CATEGORY,
  daysBetween,
  formatDate,
  formatRupiah,
  loanStatus,
  type Status,
  todayInJakarta,
} from "@/lib/format";
import { isAdmin } from "@/lib/session";

const GROUPS: { status: Status; title: string }[] = [
  { status: "terlambat", title: "Terlambat" },
  { status: "aktif", title: "Aktif" },
  { status: "selesai", title: "Selesai" },
];

const text = (value: string | string[] | undefined) => (typeof value === "string" ? value.trim() : "");

// Yang belum kembali: tempo terdekat dulu, tanpa tempo di akhir. Yang selesai: terbaru dulu.
function byUrgency(a: Loan, b: Loan) {
  if (a.returnedAt && b.returnedAt) return b.returnedAt.localeCompare(a.returnedAt) || b.id - a.id;
  return (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999") || a.loanedAt.localeCompare(b.loanedAt);
}

export default async function LoansPage({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const filter = { q: text(params.q), jenis: text(params.jenis), status: text(params.status) };
  const admin = await isAdmin();
  const [loans, borrowers] = await Promise.all([getLoans() as Promise<Loan[]>, admin ? (getBorrowers() as Promise<Borrower[]>) : []]);
  const borrowerOptions = borrowers.map(({ id, name, contact }) => ({ id, name, contact }));

  const today = todayInJakarta();
  const total = outstanding(loans);
  const q = filter.q.toLowerCase();
  const shown = loans
    .filter(
      (loan) =>
        (!q || `${loan.borrowerName}\n${loan.itemName ?? ""}`.toLowerCase().includes(q)) &&
        (!filter.jenis || loan.type === filter.jenis) &&
        (!filter.status || loanStatus(loan, today) === filter.status),
    )
    .sort(byUrgency);

  const addButton =
    borrowers.length > 0 ? (
      <LoanForm borrowers={borrowerOptions} today={today} />
    ) : (
      <Link href="/peminjam" className="btn btn--primary">
        Tambah peminjam dulu
      </Link>
    );

  const content = (
    <>
      <div className="hero glass">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Image
              src={balikinImage}
              alt=""
              loading="eager"
              className="size-11 shrink-0 rounded-full border border-edge-2 object-cover sm:size-14"
            />
            <h1>Balikiinnn</h1>
          </div>
          {admin && loans.length > 0 && addButton}
        </div>
        <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-3">
          <Total type="uang" active={filter.jenis === "uang"} value={formatRupiah(total.money)} />
          <Total
            type="barang"
            active={filter.jenis === "barang"}
            value={`${total.items.toLocaleString("id-ID")} buah`}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {GROUPS.filter(({ status }) => status !== "selesai").map(({ status, title }) => (
            <Link
              key={status}
              href={filter.status === status ? "/#daftar" : `/?status=${status}#daftar`}
              aria-current={filter.status === status}
              className="tile glow flex-row items-center"
            >
              <span className="text-sm font-semibold text-ink-2">{title}</span>
              <span className="font-display text-figure font-bold tabular-nums">
                {loans.filter((loan) => loanStatus(loan, today) === status).length}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div id="daftar" className="mt-6">
        {loans.length === 0 ? (
          <div className="glass rounded-card p-6">
            <h2>Belum ada catatan pinjaman</h2>
            <p className="mt-2 mb-4 max-w-[52ch]">
              {admin
                ? "Catat uang atau barang yang sedang dipinjam teman, nanti daftarnya muncul di sini."
                : "Sedang tidak ada uang atau barang yang dipinjam. Kalau ada, daftarnya muncul di sini."}
            </p>
            {admin && addButton}
          </div>
        ) : (
          <>
            <LoanFilter {...filter} />
            {shown.length === 0 && (
              <div className="glass mt-6 rounded-card p-6">
                <h2>Tidak ada catatan yang cocok</h2>
                <p className="mt-2">Coba kata lain, atau tampilkan semuanya lagi.</p>
                <Link href="/" className="link">
                  Hapus filter
                </Link>
              </div>
            )}
          </>
        )}

        {GROUPS.map(({ status, title }) => {
          const group = shown.filter((loan) => loanStatus(loan, today) === status);
          return (
            group.length > 0 && (
              <section key={status} aria-labelledby={status} className="mt-8">
                <h2 id={status} className="mb-3">
                  {title}
                </h2>
                <ul className="cards">
                  {group.map((loan, index) => (
                    <LoanRow key={loan.id} loan={loan} status={status} today={today} index={index}>
                      {status !== "selesai" && loan.paymentMethod && (
                        <PayButton
                          loan={{
                            amount: loan.amount,
                            lenderName: loan.lenderName,
                            paymentMethod: loan.paymentMethod,
                            paymentLabel: loan.paymentLabel,
                            paymentAccount: loan.paymentAccount,
                          }}
                        />
                      )}
                      {admin && (
                        <>
                          <ReturnButton
                            id={loan.id}
                            label={`${loan.borrowerName}, ${describe(loan)}`}
                            returned={status === "selesai"}
                          />
                          <LoanForm loan={loan} borrowers={borrowerOptions} today={today} />
                          <DeleteLoan id={loan.id} label={`${loan.borrowerName}, ${describe(loan)}`} />
                        </>
                      )}
                    </LoanRow>
                  ))}
                </ul>
              </section>
            )
          );
        })}
      </div>
    </>
  );

  return admin ? <ReturnProvider>{content}</ReturnProvider> : content;
}

function describe(loan: Loan) {
  return loan.type === "uang"
    ? formatRupiah(loan.amount!)
    : `${loan.itemName}${loan.quantity! > 1 ? ` (${loan.quantity} buah)` : ""}`;
}

// Kartu ringkasan sekaligus tombol saring. Ditekan lagi untuk menampilkan semuanya.
function Total({ type, active, value }: { type: Loan["type"]; active: boolean; value: string }) {
  return (
    <Link
      href={active ? "/#daftar" : `/?jenis=${type}#daftar`}
      aria-current={active}
      className="tile glow"
    >
      <span className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-ink-2">
        <TypeIcon type={type} />
        <span>
          {CATEGORY[type]} <span className="font-normal">({type})</span>
        </span>
      </span>
      <span className="tile__value" style={{ "--len": value.length } as React.CSSProperties}>
        <span>{value}</span>
      </span>
    </Link>
  );
}

function LoanRow({
  loan,
  status,
  today,
  index,
  children,
}: {
  loan: Loan;
  status: Status;
  today: string;
  index: number;
  children: React.ReactNode;
}) {
  return (
    <li className="card glow" style={{ "--i": index } as React.CSSProperties}>
      <div className="flex items-start gap-3">
        <span className="mt-0.5">
          <TypeIcon type={loan.type} />
        </span>
        <h3 className="min-w-0 flex-1 tabular-nums">{describe(loan)}</h3>
        <DueTag loan={loan} status={status} today={today} />
      </div>
      <p className="mt-2">
        <span className="font-semibold">{loan.borrowerName}</span>{" "}
        <span className="text-ink-2">pinjam dari</span>{" "}
        <span className="font-semibold">{loan.lenderName}</span>
      </p>
      <p className={`kind kind--${loan.type} mt-3`}>{CATEGORY[loan.type]}</p>
      <p className="mt-3 text-sm text-muted">
        <span className="whitespace-nowrap">Dipinjam {formatDate(loan.loanedAt)}</span>
        {loan.dueAt && (
          <>
            , <span className="whitespace-nowrap">jatuh tempo {formatDate(loan.dueAt)}</span>
          </>
        )}
      </p>
      {loan.note && <p className="mt-2 max-w-[65ch] text-sm whitespace-pre-line">{loan.note}</p>}
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-4 empty:hidden">
        {children}
      </div>
    </li>
  );
}

function DueTag({ loan, status, today }: { loan: Loan; status: Status; today: string }) {
  if (status === "selesai") {
    return <span className="tag tag--done">Kembali {formatDate(loan.returnedAt!)}</span>;
  }
  if (!loan.dueAt) return <span className="tag">Tanpa tempo</span>;
  const days = daysBetween(today, loan.dueAt);
  if (days < 0) return <span className="tag tag--late">Lewat {-days} hari</span>;
  return <span className="tag">{days === 0 ? "Tempo hari ini" : days === 1 ? "Tempo besok" : `${days} hari lagi`}</span>;
}
