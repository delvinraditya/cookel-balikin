import Link from "next/link";
import { DeleteLoan, LoanForm, ReturnButton, ReturnProvider } from "@/components/loan-controls";
import { LoanFilter } from "@/components/loan-filter";
import { PayButton } from "@/components/pay-button";
import { TypeIcon } from "@/components/type-icon";
import { getBorrowers, getLoans, type Loan, outstanding } from "@/lib/data";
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
  const [loans, borrowers] = await Promise.all([getLoans() as Promise<Loan[]>, admin ? getBorrowers() : []]);
  const borrowerOptions = borrowers.map(({ id, name }) => ({ id, name }));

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
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h1>Yang belum kembali</h1>
        {admin && loans.length > 0 && addButton}
      </div>

      <dl className="mt-4 mb-6 flex flex-wrap gap-x-10 gap-y-2">
        <Total type="uang" label="Hutang (uang)" value={formatRupiah(total.money)} />
        <Total type="barang" label="Pinjaman (barang)" value={`${total.items.toLocaleString("id-ID")} buah`} />
      </dl>

      {loans.length === 0 ? (
        <div className="border-t border-ink pt-6">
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
            <div className="mt-6 border-t border-ink pt-6">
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
              <h2 id={status} className="mb-2">
                {title}
              </h2>
              <ul className="ruled">
                {group.map((loan) => (
                  <LoanRow key={loan.id} loan={loan} status={status} today={today}>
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
    </>
  );

  return admin ? <ReturnProvider>{content}</ReturnProvider> : content;
}

function describe(loan: Loan) {
  return loan.type === "uang"
    ? formatRupiah(loan.amount!)
    : `${loan.itemName}${loan.quantity! > 1 ? ` (${loan.quantity} buah)` : ""}`;
}

function Total({ type, label, value }: { type: "uang" | "barang"; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <TypeIcon type={type} />
      <div>
        <dt className="text-sm text-ink-2">{label}</dt>
        <dd className="text-figure leading-tight font-bold tabular-nums">{value}</dd>
      </div>
    </div>
  );
}

function LoanRow({
  loan,
  status,
  today,
  children,
}: {
  loan: Loan;
  status: Status;
  today: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <div className="margin">
        <TypeIcon type={loan.type} />
      </div>
      <div className="py-4 pl-3">
        <div className="flex items-start justify-between gap-x-3">
          <h3 className="text-section min-w-0 flex-1 leading-snug tabular-nums">{describe(loan)}</h3>
          <DueTag loan={loan} status={status} today={today} />
        </div>
        <p className="mt-1">
          <span className="font-semibold">{loan.borrowerName}</span> pinjam dari{" "}
          <span className="font-semibold">{loan.lenderName}</span>
        </p>
        <div className="sm:flex sm:items-end sm:justify-between sm:gap-6">
          <div className="min-w-0">
            <p className={`kind kind--${loan.type} mt-2`}>{CATEGORY[loan.type]}</p>
            <p className="mt-2 text-sm text-ink-2">
              <span className="whitespace-nowrap">Dipinjam {formatDate(loan.loanedAt)}</span>
              {loan.dueAt && (
                <>
                  , <span className="whitespace-nowrap">jatuh tempo {formatDate(loan.dueAt)}</span>
                </>
              )}
            </p>
            {loan.note && <p className="mt-2 max-w-[65ch] text-sm whitespace-pre-line">{loan.note}</p>}
          </div>
          <div className="mt-2 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 empty:hidden">{children}</div>
        </div>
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
