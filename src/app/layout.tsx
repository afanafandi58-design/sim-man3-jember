import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import { headers } from "next/headers";
import { getIdentity } from "../lib/identity";
import "./globals.css";

const publicSans = Public_Sans({ subsets: ["latin"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  title: "Validasi Siswa — MAN 3 Jember",
  description: "Draf aplikasi validasi siswa MAN 3 Jember",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const identity = await getIdentity(await headers());
  const nama = identity.verified
    ? identity.name.trim() || identity.email.trim() || "Pemeriksa"
    : null;

  return (
    <html lang="id">
      <body className={publicSans.className}>
        <div className="shell">
          <header className="topbar">
            <div className="brand">
              Validasi Siswa
              <small>MAN 3 Jember</small>
            </div>
            <div className="viewer">
              {nama ? (
                <>
                  {nama}
                  {identity.verified && identity.simulated ? (
                    <div className="muted">Penampil disimulasikan (lokal)</div>
                  ) : null}
                </>
              ) : (
                <span className="muted">Belum masuk</span>
              )}
            </div>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
