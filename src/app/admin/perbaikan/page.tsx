import { daftarPerbaikan } from "../../../lib/peserta";
import { waktuWib } from "../../../lib/waktu";

export const dynamic = "force-dynamic";

export default async function PerbaikanPage() {
  const daftar = await daftarPerbaikan();

  return (
    <>
      <span className="eyebrow">Menu admin</span>
      <h1>Jejak perbaikan</h1>
      <p className="lede">
        Setiap simpan pengguna atau admin menaikkan indikator: Perbaikan 1, Perbaikan 2, dan
        seterusnya. Perubahan kolom tercatat di sini.
      </p>
      <div className="panel">
        {daftar.length === 0 ? (
          <p className="muted">Belum ada perbaikan.</p>
        ) : (
          <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Indikator</th>
                <th>NISN</th>
                <th>Nama</th>
                <th>Perubahan</th>
                <th>Oleh</th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((row) => (
                <tr key={row.id}>
                  <td>
                    <span className="badge badge-fix">Perbaikan {row.nomor}</span>
                  </td>
                  <td>{row.nisn}</td>
                  <td>{row.nama}</td>
                  <td className="diff">
                    {Object.entries(row.perubahan).map(([kolom, nilai]) => (
                      <div key={kolom}>
                        <b>{kolom}</b>: {nilai.lama || "—"} → {nilai.baru || "—"}
                      </div>
                    ))}
                  </td>
                  <td className="muted">
                    {row.pemeriksa_nama} ({row.peran})
                    <div>{waktuWib(row.created_at)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </>
  );
}
