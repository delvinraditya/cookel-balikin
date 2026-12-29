"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { todayInJakarta } from "@/lib/format";
import { borrowers, loans } from "@/lib/schema";
import { checkCredentials, createSession, deleteSession, isAdmin } from "@/lib/session";

export type ActionResult = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
};

const DONE: ActionResult = { ok: true };
const DENIED: ActionResult = {
  ok: false,
  message: "Kamu belum masuk sebagai admin, atau sesimu sudah habis. Masuk lagi, lalu ulangi.",
};
const GONE: ActionResult = {
  ok: false,
  message: "Data ini sudah tidak ada. Muat ulang halaman.",
};

const id = z.int().positive();
const optionalText = z
  .string()
  .trim()
  .max(500, "Maksimal 500 karakter.")
  .transform((value) => value || null);

const borrowerSchema = z.object({
  name: z.string().trim().min(1, "Isi nama peminjam.").max(100, "Maksimal 100 karakter."),
  contact: optionalText,
  note: optionalText,
});

const loanBase = {
  borrowerId: z.coerce.number("Pilih peminjam.").int().positive("Pilih peminjam."),
  lenderName: z
    .string("Isi nama pemberi pinjaman.")
    .trim()
    .min(1, "Isi nama pemberi pinjaman.")
    .max(100, "Maksimal 100 karakter."),
  loanedAt: z.iso.date("Isi tanggal pinjam."),
  dueAt: z.union([z.literal("").transform(() => null), z.iso.date("Tanggal tidak dikenali.")]),
  note: optionalText,
};

const loanSchema = z
  .discriminatedUnion("type", [
    z.object({
      ...loanBase,
      type: z.literal("uang"),
      amount: z
        .string("Isi nominal uangnya.")
        .transform((value) => value.replace(/[.\s]|^Rp/g, ""))
        .pipe(
          z
            .string()
            .min(1, "Isi nominal uangnya.")
            .regex(/^\d+$/, "Nominal hanya boleh angka, misalnya 150.000."),
        )
        .transform(Number)
        .pipe(
          z
            .number()
            .positive("Nominal harus lebih dari nol.")
            .max(2_000_000_000, "Nominal maksimal Rp2.000.000.000."),
        ),
      paymentMethod: z.enum(["", "label", "qris"], "Pilih cara bayarnya."),
      // Dua kolom ini hanya dikirim form saat cara bayarnya label.
      paymentLabel: z
        .string()
        .trim()
        .min(1, "Isi nama bank dan pemilik rekeningnya.")
        .max(100, "Maksimal 100 karakter.")
        .optional(),
      paymentAccount: z
        .string()
        .transform((value) => value.replace(/[\s.-]/g, ""))
        .pipe(
          z
            .string()
            .min(1, "Isi nomor rekeningnya.")
            .regex(/^\d{5,30}$/, "Nomor rekening hanya boleh angka, 5 sampai 30 digit."),
        )
        .optional(),
    }),
    z.object({
      ...loanBase,
      type: z.literal("barang"),
      itemName: z
        .string("Isi nama barangnya.")
        .trim()
        .min(1, "Isi nama barangnya.")
        .max(200, "Maksimal 200 karakter."),
      quantity: z.coerce
        .number("Isi jumlah barangnya.")
        .int("Jumlah harus bilangan bulat.")
        .min(1, "Jumlah minimal 1.")
        .max(10_000, "Jumlah maksimal 10.000."),
      itemValue: z
        .string()
        .default("")
        .transform((value) => value.replace(/[.\s]|^Rp/g, ""))
        .pipe(z.string().regex(/^\d*$/, "Nilai hanya boleh angka, misalnya 150.000."))
        .transform((value) => (value ? Number(value) : null))
        .pipe(
          z
            .number()
            .positive("Nilai harus lebih dari nol, atau kosongkan saja.")
            .max(2_000_000_000, "Nilai maksimal Rp2.000.000.000.")
            .nullable(),
        ),
    }),
  ])
  .refine((loan) => !loan.dueAt || loan.dueAt >= loan.loanedAt, {
    path: ["dueAt"],
    message: "Jatuh tempo tidak boleh sebelum tanggal pinjam.",
  })
  .refine(
    (loan) =>
      loan.type !== "uang" ||
      loan.paymentMethod !== "label" ||
      (loan.paymentLabel !== undefined && loan.paymentAccount !== undefined),
    { path: ["paymentAccount"], message: "Isi bank dan nomor rekeningnya." },
  );

function invalid(error: z.ZodError): ActionResult {
  return { ok: false, errors: z.flattenError(error).fieldErrors };
}

function isForeignKeyError(error: unknown) {
  const cause = error instanceof Error ? error.cause : null;
  // Hapus yang ditahan RESTRICT: 23001 di Postgres 18 ke atas, 23503 di versi sebelumnya.
  return ["23001", "23503"].includes((cause as { code?: string } | null)?.code ?? "");
}

export async function saveBorrower(
  borrowerId: number | null,
  formData: FormData,
): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  const parsed = borrowerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error);

  if (borrowerId === null) {
    await db.insert(borrowers).values(parsed.data);
  } else {
    const updated = await db
      .update(borrowers)
      .set(parsed.data)
      .where(eq(borrowers.id, id.parse(borrowerId)))
      .returning({ id: borrowers.id });
    if (updated.length === 0) return GONE;
  }
  refresh();
  return DONE;
}

export async function deleteBorrower(borrowerId: number): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  try {
    await db.delete(borrowers).where(eq(borrowers.id, id.parse(borrowerId)));
  } catch (error) {
    if (!isForeignKeyError(error)) throw error;
    return {
      ok: false,
      message:
        "Peminjam ini masih punya catatan pinjaman, jadi belum bisa dihapus. Hapus dulu catatan pinjamannya.",
    };
  }
  refresh();
  return DONE;
}

export async function saveLoan(loanId: number | null, formData: FormData): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  const parsed = loanSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error);

  // Kolom jenis lain dikosongkan, supaya ganti jenis saat mengubah data tetap rapi.
  const loan = parsed.data;
  const label = loan.type === "uang" && loan.paymentMethod === "label" ? loan : null;
  const values = {
    amount: null,
    itemName: null,
    quantity: null,
    itemValue: null,
    ...loan,
    paymentMethod: (loan.type === "uang" && loan.paymentMethod) || null,
    paymentLabel: label?.paymentLabel ?? null,
    paymentAccount: label?.paymentAccount ?? null,
  };
  try {
    if (loanId === null) {
      await db.insert(loans).values(values);
    } else {
      const updated = await db
        .update(loans)
        .set(values)
        .where(eq(loans.id, id.parse(loanId)))
        .returning({ id: loans.id });
      if (updated.length === 0) return GONE;
    }
  } catch (error) {
    if (!isForeignKeyError(error)) throw error;
    return { ok: false, errors: { borrowerId: ["Peminjam ini sudah tidak ada. Pilih yang lain."] } };
  }
  refresh();
  return DONE;
}

export async function deleteLoan(loanId: number): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  await db.delete(loans).where(eq(loans.id, id.parse(loanId)));
  refresh();
  return DONE;
}

export async function setReturned(loanId: number, returned: boolean): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  const updated = await db
    .update(loans)
    .set({ returnedAt: z.boolean().parse(returned) ? todayInJakarta() : null })
    .where(eq(loans.id, id.parse(loanId)))
    .returning({ id: loans.id });
  if (updated.length === 0) return GONE;
  refresh();
  return DONE;
}

export async function login(_previous: string | null, formData: FormData): Promise<string | null> {
  const credentials = z
    .object({ username: z.string().max(200), password: z.string().max(200) })
    .safeParse(Object.fromEntries(formData));
  if (
    !credentials.success ||
    !(await checkCredentials(credentials.data.username, credentials.data.password))
  ) {
    return "Username atau password salah. Periksa lagi, lalu coba masuk.";
  }
  await createSession();
  redirect("/");
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
