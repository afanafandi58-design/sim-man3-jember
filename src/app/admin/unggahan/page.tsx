import { daftarUnggahan } from "../../../lib/peserta";
import { waktuWib } from "../../../lib/waktu";

export const dynamic = "force-dynamic";

export default async function UnggahanPage() {
  const daftar = await daftarUnggahan();

  return (
    <>
      <span className="eyebrow">Menu admin</span>
      <h1>Siapa yang mengunggah</h1>
      <p className="lede">Setiap unggahan massal tercatat: berkas, jumlah baris, dan petugas.</p>
      <div className="panel">
        <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Berkas</th>
              <th>Baris</th>
              <th>Baru</th>
              <th>Diperbarui</th>
              <th>Pengunggah</th>
              <th>Waktu</th>
            </tr>
          </thead>
          <tbody>
            {daftar.map((row) => (
              <tr key={row.id}>
                <td>{row.nama_berkas}</td>
                <td>{row.jumlah_baris}</td>
                <td>{row.jumlah_baru}</td>
                <td>{row.jumlah_diperbarui}</td>
                <td>{row.pengunggah_nama}</td>
                <td className="muted">{waktuWib(row.created_at)}</td>
              </tr>
            ))}
            {daftar.length === 0 ? (
              <tr>
                <td colSpan={6} className="muted">
                  Belum ada unggahan.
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
