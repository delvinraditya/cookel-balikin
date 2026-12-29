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
          <div className="page flex min-h-14 items-center justify-between gap-4">
            <Link href="/" className="font-bold whitespace-nowrap no-underline">
              Catatan Pinjaman
            </Link>
            <NavLinks />
          </div>
        </header>
        <main className="page flex-1 pt-6 pb-16">{children}</main>
        <footer className="page flex justify-end pb-4">
          {admin ? (
            <form action={logout}>
              <button type="submit" className="link">
                Keluar
              </button>
            </form>
          ) : (
            <Link href="/login" className="link">
              Masuk admin
            </Link>
          )}
        </footer>
      </body>
    </html>
  );
}
