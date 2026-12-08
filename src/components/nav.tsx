"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const USER = [{ href: "/", label: "Cek NISN" }];
const ADMIN = [
  { href: "/admin/unggah", label: "Unggah" },
  { href: "/admin/daftar", label: "Daftar" },
  { href: "/admin/perbaikan", label: "Perbaikan" },
  { href: "/admin/unggahan", label: "Unggahan" },
  { href: "/admin/unduh", label: "Unduh" },
];

export function Nav({ admin }: { admin: boolean }) {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Menu">
      <span className="group">Pengguna</span>
      {USER.map((item) => (
        <Link key={item.href} href={item.href} className={path === item.href ? "active" : ""}>
          {item.label}
        </Link>
      ))}
      {admin ? (
        <>
          <span className="group">Admin</span>
          {ADMIN.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={path === item.href || path.startsWith(item.href + "/") ? "active" : ""}
            >
              {item.label}
            </Link>
          ))}
        </>
      ) : null}
    </nav>
  );
}
