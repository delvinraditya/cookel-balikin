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
    loanedAt: date("loaned_at").notNull(),
    dueAt: date("due_at"),
    returnedAt: date("returned_at"),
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
  ],
);
