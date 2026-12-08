import type { Metadata } from "next";
import { Cormorant_Garamond, Public_Sans } from "next/font/google";
import { headers } from "next/headers";
import { Nav } from "../components/nav";
import { viewerFromHeaders } from "../lib/auth";
import "./globals.css";

const publicSans = Public_Sans({ subsets: ["latin"], weight: ["400", "600", "700"] });
const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--display-font",
});

export const metadata: Metadata = {
  title: "Padan Siswa — MAN 3 Jember",
  description: "Padankan data siswa dengan daftar resmi MAN 3 Jember.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const viewer = await viewerFromHeaders(await headers());

  return (
    <html lang="id">
      <body className={`${publicSans.className} ${display.variable}`}>
        <div className="shell">
          <header className="topbar">
            <div className="brand">
              Padan Siswa
              <small>MAN 3 Jember · Daftar Siswa 2026/2027 Ganjil</small>
            </div>
            <div className="viewer">
              {viewer ? (
                <>
                  {viewer.name}
                  <div className="muted">{viewer.admin ? "Admin" : "Pengguna"}</div>
                  {viewer.simulated ? <div className="muted">Penampil disimulasikan (lokal)</div> : null}
                </>
              ) : (
                <span className="muted">Belum masuk</span>
              )}
            </div>
          </header>
          {viewer ? <Nav admin={viewer.admin} /> : null}
          {children}
        </div>
      </body>
    </html>
  );
}
