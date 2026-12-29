import type { Metadata } from "next";
import { Epilogue } from "next/font/google";
import Link from "next/link";
import { logout } from "@/app/actions";
import { NavLinks } from "@/components/nav-links";
import { isAdmin } from "@/lib/session";
import "./globals.css";

const epilogue = Epilogue({ variable: "--font-epilogue", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Catatan Pinjaman",
  description: "Catatan uang dan barang yang sedang dipinjam teman.",
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const admin = await isAdmin();

  return (
    <html lang="id" className={epilogue.variable}>
      <body className="flex min-h-dvh flex-col">
        <header className="border-b border-ink">
          <div className="page flex min-h-14 flex-wrap items-center justify-between gap-x-4 py-2 sm:py-0">
            <Link href="/" className="font-bold whitespace-nowrap no-underline sm:mr-auto">
              Catatan Pinjaman
            </Link>
            {/* Di HP, menu turun ke baris kedua supaya tombol tetap di pojok kanan atas. */}
            <div className="order-last w-full sm:order-none sm:w-auto">
              <NavLinks />
            </div>
            {admin ? (
              <form action={logout}>
                <button type="submit" className="btn">
                  Keluar
                </button>
              </form>
            ) : (
              <Link href="/login" className="btn">
                Login
              </Link>
            )}
          </div>
        </header>
        <main className="page flex-1 pt-6 pb-16">{children}</main>
      </body>
    </html>
  );
}
