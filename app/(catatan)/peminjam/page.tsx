import type { Metadata } from "next";
import Link from "next/link";
import { BorrowerForm, DeleteBorrower } from "@/components/borrower-controls";
import {
  type Borrower,
  getBorrowers,
  getLoans,
  leaderboardScore,
  type Loan,
} from "@/lib/data";
import { formatRupiah, loanStatus, todayInJakarta } from "@/lib/format";
import { isAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Leaderboard | Catatan Pinjaman" };

export default async function BorrowersPage() {
  const [admin, borrowers, loans] = await Promise.all([
    isAdmin(),
    getBorrowers() as Promise<Borrower[]>,
    getLoans() as Promise<Loan[]>,
  ]);
  const today = todayInJakarta();

  const entries = borrowers.map((borrower) => {
    const own = loans.filter((loan) => loan.borrowerId === borrower.id);
    const late = own.filter((loan) => loanStatus(loan, today) === "terlambat").length;
    return { borrower, late, score: leaderboardScore(own) };
  });
  // Nominal terbesar dulu, lalu jumlah barang tanpa nilai. Kalau sama persis, peringkatnya juga sama.
  const ranked = entries
    .filter(({ score }) => score.nominal || score.unvalued)
    .sort((a, b) => b.score.nominal - a.score.nominal || b.score.unvalued - a.score.unvalued);
  const rankOf = ({ score }: Entry) =>
    ranked.findIndex((e) => e.score.nominal === score.nominal && e.score.unvalued === score.unvalued) + 1;
  const clear = entries.filter((entry) => !ranked.includes(entry));

  return (
    <>
      <div className="mt-4 mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h1>Leaderboard</h1>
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
        <>
          {ranked.length > 0 && (
            <>
              <h2 className="sr-only">Peringkat</h2>
              <p className="mb-4 max-w-[65ch] text-sm text-ink-2">
                Diurutkan dari nominal yang belum kembali: uang ditambah nilai barang. Barang tanpa nilai
                dihitung per buah.
              </p>
              <ol className="grid gap-3">
                {ranked.map((entry, index) => (
                  <BorrowerCard
                    key={entry.borrower.id}
                    entry={entry}
                    rank={rankOf(entry)}
                    index={index}
                    admin={admin}
                  />
                ))}
              </ol>
            </>
          )}
          {clear.length > 0 && (
            <section aria-labelledby="beres" className="mt-8">
              <h2 id="beres" className="mb-3">
                Tidak ada pinjaman aktif
              </h2>
              <ul className="cards">
                {clear.map((entry, index) => (
                  <BorrowerCard key={entry.borrower.id} entry={entry} index={index} admin={admin} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}

type Entry = { borrower: Borrower; late: number; score: ReturnType<typeof leaderboardScore> };

function BorrowerCard({
  entry: { borrower, late, score },
  rank,
  index,
  admin,
}: {
  entry: Entry;
  rank?: number;
  index: number;
  admin: boolean;
}) {
  const unvalued = score.unvalued > 0 && `${score.unvalued} barang`;
  // Rincian hanya perlu kalau angka utamanya gabungan.
  const detail = [
    score.goods > 0 && score.money > 0 && `uang ${formatRupiah(score.money)}`,
    score.goods > 0 && `barang senilai ${formatRupiah(score.goods)}`,
    score.nominal > 0 && unvalued && `${unvalued} tanpa nilai`,
  ].filter(Boolean);
  return (
    <li className="card glow" style={{ "--i": index } as React.CSSProperties}>
      <div className="flex items-start gap-3">
        {rank && (
          <span className={`rank ${rank <= 3 ? "rank--top" : ""}`}>
            <span className="sr-only">Peringkat </span>
            {rank}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="min-w-0">
              <Link href={`/?q=${encodeURIComponent(borrower.name)}`}>{borrower.name}</Link>
            </h3>
            {rank && (
              <p className="font-display text-figure leading-tight font-bold tabular-nums">
                {score.nominal > 0 ? formatRupiah(score.nominal) : unvalued}
              </p>
            )}
          </div>
          {(detail.length > 0 || late > 0) && (
            <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <p className="text-sm text-muted tabular-nums">{detail.join(", ")}</p>
              {late > 0 && <span className="tag tag--late">{late} lewat tempo</span>}
            </div>
          )}
          {borrower.contact && <p className="mt-1 text-sm">{borrower.contact}</p>}
          {borrower.note && (
            <p className="mt-1 max-w-[65ch] text-sm whitespace-pre-line">{borrower.note}</p>
          )}
          {admin && (
            <div className="flex gap-4 pt-2">
              <BorrowerForm borrower={borrower} />
              <DeleteBorrower id={borrower.id} name={borrower.name} />
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
