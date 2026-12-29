import type { Metadata } from "next";
import Link from "next/link";
import { BorrowerForm, DeleteBorrower } from "@/components/borrower-controls";
import { type Borrower, getBorrowers, getLoans, type Loan, outstanding } from "@/lib/data";
import { formatRupiah, loanStatus, todayInJakarta } from "@/lib/format";
import { isAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Peminjam | Catatan Pinjaman" };

export default async function BorrowersPage() {
  const [admin, borrowers, loans] = await Promise.all([
    isAdmin(),
    getBorrowers() as Promise<Borrower[]>,
    getLoans() as Promise<Loan[]>,
  ]);
  const today = todayInJakarta();

  return (
    <>
      <div className="mt-4 mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h1>Peminjam</h1>
        {admin && borrowers.length > 0 && <BorrowerForm />}
      </div>

      {borrowers.length === 0 ? (
        <div className="glass rounded-card p-6">
          <h2>Belum ada peminjam</h2>
          <p className="mt-2 mb-4 max-w-[52ch]">
            {admin
              ? "Tambahkan nama temanmu dulu, baru pinjamannya bisa dicatat."
              : "Teman yang pernah meminjam akan muncul di sini."}
          </p>
          {admin && <BorrowerForm />}
        </div>
      ) : (
        <ul className="cards">
          {borrowers.map((borrower, index) => (
            <li
              key={borrower.id}
              className="card glow"
              style={{ "--i": index } as React.CSSProperties}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="text-title">
                  <Link href={`/?q=${encodeURIComponent(borrower.name)}`}>{borrower.name}</Link>
                </h2>
                <Summary loans={loans.filter((loan) => loan.borrowerId === borrower.id)} today={today} />
              </div>
              {borrower.contact && <p className="mt-1 text-sm">{borrower.contact}</p>}
              {borrower.note && (
                <p className="mt-1 max-w-[65ch] text-sm whitespace-pre-line">{borrower.note}</p>
              )}
              {admin && (
                <div className="mt-auto flex gap-4 pt-2">
                  <BorrowerForm borrower={borrower} />
                  <DeleteBorrower id={borrower.id} name={borrower.name} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Summary({ loans, today }: { loans: Loan[]; today: string }) {
  const { money, items } = outstanding(loans);
  const late = loans.filter((loan) => loanStatus(loan, today) === "terlambat").length;
  if (!money && !items) return <p className="text-sm text-ink-2">Tidak ada pinjaman aktif</p>;
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <p className="font-bold tabular-nums">
        {[money && formatRupiah(money), items && `${items} barang`].filter(Boolean).join(" dan ")}
      </p>
      {late > 0 && <span className="tag tag--late">{late} lewat tempo</span>}
    </div>
  );
}
