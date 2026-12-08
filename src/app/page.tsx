import { headers } from "next/headers";
import { CekForm } from "../components/cek-form";
import { viewerFromHeaders } from "../lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const viewer = await viewerFromHeaders(await headers());

  return (
    <>
      <span className="eyebrow">Layanan pengguna</span>
      <h1>Padankan data siswa</h1>
      <p className="lede">
        Masukkan NISN. Jika belum ada di pangkalan, kolom resmi tampil kosong. Jika sudah diunggah
        atau diperbaiki, isian terbaru ditampilkan. Setiap simpan menjadi Perbaikan 1, Perbaikan 2,
        dan seterusnya.
      </p>
      {!viewer ? (
        <div className="note">
          <strong>Masuk diperlukan.</strong> Padan Siswa bersifat privat. Buka aplikasi ini dari
          akun Cursor yang diundang.
        </div>
      ) : (
        <CekForm />
      )}
    </>
  );
}
