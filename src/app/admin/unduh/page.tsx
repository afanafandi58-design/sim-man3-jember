export const dynamic = "force-dynamic";

export default function UnduhPage() {
  return (
    <>
      <span className="eyebrow">Menu admin</span>
      <h1>Unduh data kembali</h1>
      <p className="lede">
        Berkas unduhan memakai header yang sama dengan Daftar Siswa resmi, termasuk perbaikan
        terbaru.
      </p>
      <div className="panel">
        <h2>Pangkalan saat ini</h2>
        <p className="muted">Satu lembar DATA_SISWA, kolom persis seperti templat sekolah.</p>
        <div className="actions">
          <a className="btn" href="/api/admin/unduh?jenis=data">
            Unduh data lengkap
          </a>
          <a className="btn btn-secondary" href="/api/admin/unduh?jenis=templat">
            Templat kosong
          </a>
          <a className="btn btn-secondary" href="/api/admin/unduh?jenis=contoh">
            Contoh fiktif
          </a>
        </div>
      </div>
    </>
  );
}
