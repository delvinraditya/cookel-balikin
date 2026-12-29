import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import Link from "next/link";
import { logout } from "@/app/actions";
import { NavLinks } from "@/components/nav-links";
import { PointerLight } from "@/components/pointer-light";
import { isAdmin } from "@/lib/session";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Catatan Pinjaman",
  description: "Catatan uang dan barang yang sedang dipinjam teman.",
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const admin = await isAdmin();

  return (
    <html lang="id" className={`${inter.variable} ${montserrat.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <PointerLight />
        {/* contents: supaya navbar tetap menempel sepanjang halaman, bukan hanya di dalam header. */}
        <header className="contents">
          <div className="page sticky top-0 z-(--z-nav)">
            <div className="navbar">
              {/* Di HP nama aplikasi disembunyikan, supaya kedua menu dan tombol login muat sebaris. */}
              <Link
                href="/"
                className="ml-2 hidden font-display font-bold whitespace-nowrap no-underline sm:block"
              >
                Catatan Pinjaman
              </Link>
              <div className="mr-auto sm:mr-0 sm:ml-auto">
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
          </div>
        </header>
        <main className="page flex-1 pt-4 pb-32">{children}</main>
      </body>
    </html>
  );
}
