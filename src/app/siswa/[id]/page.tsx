import Link from "next/link";
import { notFound } from "next/navigation";
import { getAudit, getSiswa, statusLabel } from "../../../lib/siswa";
import { ValidasiForm } from "./validasi-form";

export const dynamic = "force-dynamic";

function badgeClass(status: string): string {
  if (status === "valid") return "badge badge-valid";
  if (status === "tidak_valid") return "badge badge-tidak_valid";
  return "badge badge-belum";
}

function formatWaktu(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  }).format(date);
}

export default async function SiswaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const siswa = await getSiswa(id);
  if (!siswa) notFound();
  const audit = await getAudit(siswa.id);

  return (
    <>
      <div className="draft">
        <strong>Draf.</strong> Kolom identitas hanya NISN, nama, dan kelas sampai form resmi
        dikirim. Ini data contoh.
      </div>

      <p><Link href="/">← Kembali ke daftar</Link></p>
      <section className="hero">
        <h1>{siswa.nama}</h1>
        <p>
          <span className={badgeClass(siswa.status)}>{statusLabel(siswa.status)}</span>
          {siswa.is_contoh ? " · Data contoh" : null}
        </p>
      </section>

      <div className="panel">
        <div className="fields">
          <div>
            <div className="field-label">NISN</div>
            <div className="field-value">{siswa.nisn}</div>
          </div>
          <div>
            <div className="field-label">Kelas</div>
            <div className="field-value">{siswa.kelas}</div>
          </div>
          <div className="full">
            <div className="field-label">Nama</div>
            <div className="field-value">{siswa.nama}</div>
          </div>
        </div>
      </div>

      <div className="panel">
        <h2 style={{ marginTop: 0, color: "var(--brand-dark)" }}>Tandai validasi</h2>
        <ValidasiForm
          id={siswa.id}
          statusAwal={siswa.status === "valid" || siswa.status === "tidak_valid" ? siswa.status : "valid"}
          catatanAwal={siswa.catatan ?? ""}
        />
        {siswa.validated_by_name ? (
          <p className="muted">
            Terakhir oleh {siswa.validated_by_name} · {formatWaktu(siswa.validated_at)}
          </p>
        ) : null}
      </div>

      <div className="panel">
        <h2 style={{ marginTop: 0, color: "var(--brand-dark)" }}>Jejak keputusan</h2>
        {audit.length === 0 ? (
          <p className="muted">Belum ada keputusan.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Dari</th>
                <th>Menjadi</th>
                <th>Pemeriksa</th>
                <th>Alasan</th>
              </tr>
            </thead>
            <tbody>
              {audit.map((row) => (
                <tr key={row.id}>
                  <td>{formatWaktu(row.created_at)}</td>
                  <td>{statusLabel(row.status_lama)}</td>
                  <td>{statusLabel(row.status_baru)}</td>
                  <td>{row.pemeriksa_nama}</td>
                  <td>{row.catatan || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
