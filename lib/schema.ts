import { sql } from "drizzle-orm";
import { check, date, index, integer, pgTable, text } from "drizzle-orm/pg-core";

export const borrowers = pgTable("borrowers", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
  contact: text(),
  note: text(),
});

export const loans = pgTable(
  "loans",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    borrowerId: integer("borrower_id")
      .notNull()
      .references(() => borrowers.id, { onDelete: "restrict" }),
    lenderName: text("lender_name").notNull(),
    type: text({ enum: ["uang", "barang"] }).notNull(),
    amount: integer(),
    itemName: text("item_name"),
    quantity: integer(),
    itemValue: integer("item_value"),
    loanedAt: date("loaned_at").notNull(),
    dueAt: date("due_at"),
    returnedAt: date("returned_at"),
    paymentMethod: text("payment_method", { enum: ["label", "qris"] }),
    paymentLabel: text("payment_label"),
    paymentAccount: text("payment_account"),
    note: text(),
  },
  (t) => [
    index("loans_borrower_id_idx").on(t.borrowerId),
    // Uang hanya punya nominal, barang hanya punya nama dan jumlah.
    check(
      "loans_type_fields",
      sql`(${t.type} = 'uang' and ${t.amount} is not null and ${t.amount} > 0 and ${t.itemName} is null and ${t.quantity} is null)
        or (${t.type} = 'barang' and ${t.itemName} is not null and ${t.quantity} is not null and ${t.quantity} > 0 and ${t.amount} is null)`,
    ),
    // Nilai barang opsional, totalnya untuk semua buah di catatan itu.
    check(
      "loans_item_value",
      sql`${t.itemValue} is null or (${t.type} = 'barang' and ${t.itemValue} > 0)`,
    ),
    // Cara bayar hanya untuk uang. Label wajib punya bank dan nomor, QRIS memakai public/QRIS.png.
    check(
      "loans_payment_fields",
      sql`(${t.paymentMethod} is null and ${t.paymentLabel} is null and ${t.paymentAccount} is null)
        or (${t.type} = 'uang' and ${t.paymentMethod} is not null and (
          (${t.paymentMethod} = 'qris' and ${t.paymentLabel} is null and ${t.paymentAccount} is null)
          or (${t.paymentMethod} = 'label' and ${t.paymentLabel} is not null and ${t.paymentAccount} is not null)
        ))`,
    ),
  ],
);
