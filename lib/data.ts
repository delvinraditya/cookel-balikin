import "server-only";
import { eq, sql } from "drizzle-orm";
import { db } from "./db";
import { borrowers, loans } from "./schema";
import { isAdmin } from "./session";

// contact dan note hanya ikut di-SELECT untuk admin. Hasilnya tidak boleh di-cache lintas request.
const publicLoan = {
  id: loans.id,
  borrowerId: loans.borrowerId,
  borrowerName: borrowers.name,
  lenderName: loans.lenderName,
  type: loans.type,
  amount: loans.amount,
  itemName: loans.itemName,
  quantity: loans.quantity,
  itemValue: loans.itemValue,
  loanedAt: loans.loanedAt,
  dueAt: loans.dueAt,
  returnedAt: loans.returnedAt,
  paymentMethod: loans.paymentMethod,
  paymentLabel: loans.paymentLabel,
  paymentAccount: loans.paymentAccount,
};
const publicBorrower = { id: borrowers.id, name: borrowers.name };

export async function getLoans() {
  if (await isAdmin()) {
    return db
      .select({ ...publicLoan, note: loans.note })
      .from(loans)
      .innerJoin(borrowers, eq(loans.borrowerId, borrowers.id));
  }
  return db
    .select(publicLoan)
    .from(loans)
    .innerJoin(borrowers, eq(loans.borrowerId, borrowers.id));
}

export async function getBorrowers() {
  if (await isAdmin()) {
    return db
      .select({ ...publicBorrower, contact: borrowers.contact, note: borrowers.note })
      .from(borrowers)
      .orderBy(sql`lower(${borrowers.name})`);
  }
  return db.select(publicBorrower).from(borrowers).orderBy(sql`lower(${borrowers.name})`);
}

type LoanRow = Awaited<ReturnType<typeof getLoans>>[number];
type BorrowerRow = Awaited<ReturnType<typeof getBorrowers>>[number];
export type Loan = LoanRow & { note?: string | null };
export type Borrower = BorrowerRow & { contact?: string | null; note?: string | null };

// Uang dan barang selalu dijumlah terpisah.
export function outstanding(list: Loan[]) {
  const open = list.filter((loan) => !loan.returnedAt);
  return {
    money: open.reduce((sum, loan) => sum + (loan.amount ?? 0), 0),
    items: open.reduce((sum, loan) => sum + (loan.quantity ?? 0), 0),
  };
}

// Khusus leaderboard: uang ditambah nilai barang. Barang tanpa nilai dihitung per buah, tidak ikut nominal.
export function leaderboardScore(list: Loan[]) {
  const open = list.filter((loan) => !loan.returnedAt);
  const money = open.reduce((sum, loan) => sum + (loan.amount ?? 0), 0);
  const goods = open.reduce((sum, loan) => sum + (loan.itemValue ?? 0), 0);
  const unvalued = open.reduce((sum, loan) => sum + (loan.itemValue ? 0 : (loan.quantity ?? 0)), 0);
  return { money, goods, nominal: money + goods, unvalued };
}
