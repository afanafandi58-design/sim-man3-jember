import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel">
      <h1 style={{ marginTop: 0 }}>Siswa tidak ditemukan</h1>
      <p className="muted">Periksa tautan, atau kembali ke daftar.</p>
      <Link className="btn" href="/">Kembali</Link>
    </div>
  );
}
