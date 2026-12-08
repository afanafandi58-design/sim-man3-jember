import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel">
      <h1 style={{ marginTop: 0 }}>Halaman tidak ditemukan</h1>
      <p className="muted">Periksa tautan, atau kembali ke pencarian NISN.</p>
      <Link className="btn" href="/">
        Kembali
      </Link>
    </div>
  );
}
