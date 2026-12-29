"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Halaman" className="flex gap-4">
      {[
        ["/", "Pinjaman"],
        ["/peminjam", "Peminjam"],
      ].map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="link no-underline aria-[current=page]:underline aria-[current=page]:decoration-2"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
