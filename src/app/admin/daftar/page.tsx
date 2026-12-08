import { daftarPeserta } from "../../../lib/peserta";
import { waktuWib } from "../../../lib/waktu";

export const dynamic = "force-dynamic";

export default async function DaftarPage() {
  const daftar = await daftarPeserta();
  const diperbaiki = daftar.filter((row) => row.perbaikan_ke > 0).length;

  return (
    <>
      <span className="eyebrow">Menu admin</span>
      <h1>Daftar siswa</h1>
      <p className="lede">Ringkasan pangkalan setelah unggahan dan perbaikan.</p>
      <div className="stats">
        <div className="stat">
          <span>Total</span>
          <strong>{daftar.length}</strong>
        </div>
        <div className="stat">
          <span>Sudah diperbaiki</span>
          <strong>{diperbaiki}</strong>
        </div>
        <div className="stat">
          <span>Belum diperbaiki</span>
          <strong>{daftar.length - diperbaiki}</strong>
        </div>
        <div className="stat">
          <span>Kolom resmi</span>
          <strong>18</strong>
        </div>
      </div>
      <div className="panel">
        <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>NISN</th>
              <th>Nama Lengkap</th>
              <th>Tingkat - Rombel</th>
              <th>Status</th>
              <th>Perbaikan</th>
              <th>Pengubah</th>
            </tr>
          </thead>
          <tbody>
            {daftar.map((row) => (
              <tr key={row.id}>
                <td>{row.nisn}</td>
                <td>{row.data["Nama Lengkap"]}</td>
                <td>{row.data["Tingkat - Rombel"]}</td>
                <td>{row.data.Status || "—"}</td>
                <td>
                  {row.perbaikan_ke > 0 ? (
                    <span className="badge badge-fix">Perbaikan {row.perbaikan_ke}</span>
                  ) : (
                    <span className="badge">—</span>
                  )}
                </td>
                <td className="muted">
                  {row.updated_by_name ?? "—"}
                  <div>{waktuWib(row.updated_at)}</div>
                </td>
              </tr>
            ))}
            {daftar.length === 0 ? (
              <tr>
                <td colSpan={6} className="muted">
                  Belum ada data. Unggah berkas resmi terlebih dahulu.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
        </div>
      </div>
    </>
  );
}
