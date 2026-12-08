"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  id: number;
  statusAwal: "valid" | "tidak_valid";
  catatanAwal: string;
};

export function ValidasiForm({ id, statusAwal, catatanAwal }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<"valid" | "tidak_valid">(statusAwal);
  const [catatan, setCatatan] = useState(catatanAwal);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setOk("");
    if (status === "tidak_valid" && catatan.trim() === "") {
      setError("Isi alasan jika status tidak valid.");
      return;
    }
    setPending(true);
    try {
      const response = await fetch(`/api/siswa/${id}/validasi`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status, catatan: catatan.trim() }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Gagal menyimpan.");
        return;
      }
      setOk("Keputusan tersimpan.");
      router.refresh();
    } catch {
      setError("Gagal menyimpan.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      {error ? <div className="alert alert-error">{error}</div> : null}
      {ok ? <div className="alert alert-ok">{ok}</div> : null}
      <div className="radio-row">
        <label>
          <input
            type="radio"
            name="status"
            checked={status === "valid"}
            onChange={() => setStatus("valid")}
          />
          Valid
        </label>
        <label>
          <input
            type="radio"
            name="status"
            checked={status === "tidak_valid"}
            onChange={() => setStatus("tidak_valid")}
          />
          Tidak valid
        </label>
      </div>
      <label htmlFor="catatan">{status === "tidak_valid" ? "Alasan (wajib)" : "Catatan (opsional)"}</label>
      <textarea
        id="catatan"
        value={catatan}
        onChange={(event) => setCatatan(event.target.value)}
        maxLength={500}
        placeholder={status === "tidak_valid" ? "Contoh: NISN tidak sesuai dokumen" : "Opsional"}
      />
      <div className="actions" style={{ marginTop: 12 }}>
        <button className="btn" type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan keputusan"}
        </button>
      </div>
    </form>
  );
}
