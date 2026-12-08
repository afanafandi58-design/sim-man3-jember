import Link from "next/link";
import { cariSiswa, ringkasan, statusLabel } from "../lib/siswa";

export const dynamic = "force-dynamic";

function badgeClass(status: string): string {
  if (status === "valid") return "badge badge-valid";
  if (status === "tidak_valid") return "badge badge-tidak_valid";
  return "badge badge-belum";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const q = params.q ?? "";
  const status = params.status ?? "";
  const [counts, daftar] = await Promise.all([ringkasan(), cariSiswa(q, status)]);

  return (
    <>
      <div className="draft">
        <strong>Draf.</strong> Form resmi validasi belum diterima. Sementara hanya NISN, nama, dan
        kelas, plus status valid / tidak valid. Data di bawah adalah <strong>data contoh</strong>,
        bukan data siswa sungguhan.
      </div>

      <section className="hero">
        <h1>Cek dan tandai siswa</h1>
        <p>Cari NISN, nama, atau kelas, lalu buka data siswa untuk menandai valid atau tidak valid.</p>
      </section>

      <div className="stats">
        <div className="stat"><span>Total contoh</span><strong>{counts.total}</strong></div>
        <div className="stat"><span>Belum dicek</span><strong>{counts.belum}</strong></div>
        <div className="stat"><span>Valid</span><strong>{counts.valid}</strong></div>
        <div className="stat"><span>Tidak valid</span><strong>{counts.tidak_valid}</strong></div>
      </div>

      <div className="panel">
        <form className="toolbar" method="get" action="/">
          <div className="grow">
            <label htmlFor="q">Cari</label>
            <input id="q" name="q" defaultValue={q} placeholder="NISN, nama, atau kelas" />
          </div>
          <div>
            <label htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={status}>
              <option value="">Semua</option>
              <option value="belum">Belum dicek</option>
              <option value="valid">Valid</option>
              <option value="tidak_valid">Tidak valid</option>
            </select>
          </div>
          <button className="btn" type="submit">Cari</button>
        </form>

        <table>
          <thead>
            <tr>
              <th>NISN</th>
              <th>Nama</th>
              <th>Kelas</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {daftar.map((siswa) => (
              <tr key={siswa.id}>
                <td>{siswa.nisn}</td>
                <td>{siswa.nama}</td>
                <td>{siswa.kelas}</td>
                <td><span className={badgeClass(siswa.status)}>{statusLabel(siswa.status)}</span></td>
                <td><Link href={`/siswa/${siswa.id}`}>Buka</Link></td>
              </tr>
            ))}
            {daftar.length === 0 ? (
              <tr><td colSpan={5} className="muted">Tidak ada siswa yang cocok.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
