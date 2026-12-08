"use client";

import { useState } from "react";

type Hasil = { jumlah: number; baru: number; diperbarui: number };

export function UnggahForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [hasil, setHasil] = useState<Hasil | null>(null);

  async function kirim(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setHasil(null);
    const form = event.currentTarget;
    const file = (form.elements.namedItem("berkas") as HTMLInputElement).files?.[0];
    if (!file) {
      setError("Pilih berkas Excel (.xlsx).");
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.set("berkas", file);
      const res = await fetch("/api/admin/unggah", { method: "POST", body });
      const json = (await res.json()) as Hasil & { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal mengunggah.");
        return;
      }
      setHasil(json);
      form.reset();
    } catch {
      setError("Tidak dapat menghubungi layanan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel" onSubmit={kirim}>
      <h2>Unggah daftar resmi</h2>
      <p className="muted">
        Header kolom harus sama persis dengan templat Daftar Siswa. Semua lembar dalam berkas
        dibaca. Baris menjadi pangkalan data.
      </p>
      {error ? <div className="alert alert-error">{error}</div> : null}
      {hasil ? (
        <div className="alert alert-ok">
          Terunggah {hasil.jumlah} baris · {hasil.baru} baru · {hasil.diperbarui} diperbarui.
        </div>
      ) : null}
      <label htmlFor="berkas">Berkas .xlsx</label>
      <input id="berkas" name="berkas" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" />
      <div className="actions" style={{ marginTop: 14 }}>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Mengunggah…" : "Unggah menjadi data"}
        </button>
        <a className="btn btn-secondary" href="/api/admin/unduh?jenis=templat">
          Unduh templat kosong
        </a>
        <a className="btn btn-secondary" href="/api/admin/unduh?jenis=contoh">
          Unduh contoh (bukan data sungguhan)
        </a>
      </div>
    </form>
  );
}
