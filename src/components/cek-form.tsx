"use client";

import { useMemo, useState } from "react";
import { barisKosong, KOLOM, type BarisSiswa, normalisasiNisn } from "../lib/kolom";

type Lookup = {
  found: boolean;
  nisn: string;
  data: BarisSiswa;
  perbaikan_ke: number;
  updated_at: string | null;
  updated_by_name: string | null;
};

const SELECT: Partial<Record<(typeof KOLOM)[number], string[]>> = {
  "Jenis Kelamin": ["Laki-laki", "Perempuan"],
  Status: ["Aktif", "Aktif Tanpa Rombel", "Tidak Aktif"],
};

const AREA: Set<string> = new Set(["Alamat"]);

export function CekForm() {
  const [nisnInput, setNisnInput] = useState("");
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [data, setData] = useState<BarisSiswa>(barisKosong());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const judul = useMemo(() => {
    if (!lookup) return null;
    if (!lookup.found) return "Belum ada data — isi kolom resmi, lalu simpan.";
    if (lookup.perbaikan_ke > 0) return `Data terbaru · Perbaikan ${lookup.perbaikan_ke}`;
    return "Data dari unggahan resmi.";
  }, [lookup]);

  async function cari(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setOk("");
    const nisn = normalisasiNisn(nisnInput);
    if (nisn.length < 5) {
      setError("Masukkan NISN.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/peserta?nisn=${encodeURIComponent(nisn)}`);
      const json = (await res.json()) as Lookup & { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal mencari.");
        return;
      }
      setLookup(json);
      setData({ ...json.data, NISN: json.nisn });
    } catch {
      setError("Tidak dapat menghubungi layanan.");
    } finally {
      setBusy(false);
    }
  }

  async function simpan(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setOk("");
    setBusy(true);
    try {
      const res = await fetch("/api/peserta", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ nisn: data.NISN, data }),
      });
      const json = (await res.json()) as {
        error?: string;
        perbaikan_ke?: number;
        data?: BarisSiswa;
        updated_at?: string;
        updated_by_name?: string;
      };
      if (!res.ok) {
        setError(json.error ?? "Gagal menyimpan.");
        return;
      }
      setData(json.data ?? data);
      setLookup({
        found: true,
        nisn: data.NISN,
        data: json.data ?? data,
        perbaikan_ke: json.perbaikan_ke ?? 0,
        updated_at: json.updated_at ?? null,
        updated_by_name: json.updated_by_name ?? null,
      });
      setOk(
        json.perbaikan_ke
          ? `Tersimpan sebagai Perbaikan ${json.perbaikan_ke}.`
          : "Tersimpan.",
      );
    } catch {
      setError("Tidak dapat menghubungi layanan.");
    } finally {
      setBusy(false);
    }
  }

  function setField(kolom: (typeof KOLOM)[number], value: string) {
    setData((prev) => ({ ...prev, [kolom]: value }));
  }

  return (
    <>
      <div className="panel">
        <h2>Cari dengan NISN</h2>
        <form onSubmit={cari} className="nisn-row">
          <div className="grow">
            <label htmlFor="nisn">NISN</label>
            <input
              id="nisn"
              inputMode="numeric"
              autoComplete="off"
              value={nisnInput}
              onChange={(e) => setNisnInput(e.target.value)}
              placeholder="Contoh: 0010000001"
            />
          </div>
          <button className="btn" type="submit" disabled={busy}>
            {busy && !lookup ? "Mencari…" : "Tampilkan"}
          </button>
        </form>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {ok ? <div className="alert alert-ok">{ok}</div> : null}

      {lookup ? (
        <form className="panel" onSubmit={simpan}>
          <h2>{judul}</h2>
          <p className="muted">
            {lookup.found
              ? lookup.updated_by_name
                ? `Terakhir diubah oleh ${lookup.updated_by_name}.`
                : "Data sudah ada di pangkalan."
              : "Kolom masih kosong. Isian mengikuti header resmi Daftar Siswa."}
          </p>
          {lookup.perbaikan_ke > 0 ? (
            <p>
              <span className="badge badge-fix">Perbaikan {lookup.perbaikan_ke}</span>
            </p>
          ) : lookup.found ? (
            <p>
              <span className="badge badge-ok">Unggahan resmi</span>
            </p>
          ) : (
            <p>
              <span className="badge badge-warn">Belum ada data</span>
            </p>
          )}

          <div className="grid">
            {KOLOM.map((kolom) => {
              const options = SELECT[kolom];
              const full = AREA.has(kolom) || kolom === "Nama Lengkap" || kolom === "Alamat";
              return (
                <div key={kolom} className={full ? "full" : undefined}>
                  <label htmlFor={`f-${kolom}`}>{kolom}</label>
                  {options ? (
                    <select
                      id={`f-${kolom}`}
                      value={data[kolom]}
                      onChange={(e) => setField(kolom, e.target.value)}
                    >
                      <option value="">— pilih —</option>
                      {options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                      {data[kolom] && !options.includes(data[kolom]) ? (
                        <option value={data[kolom]}>{data[kolom]}</option>
                      ) : null}
                    </select>
                  ) : AREA.has(kolom) ? (
                    <textarea
                      id={`f-${kolom}`}
                      value={data[kolom]}
                      onChange={(e) => setField(kolom, e.target.value)}
                    />
                  ) : (
                    <input
                      id={`f-${kolom}`}
                      value={data[kolom]}
                      readOnly={kolom === "NISN"}
                      onChange={(e) => setField(kolom, e.target.value)}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="actions" style={{ marginTop: 16 }}>
            <button className="btn" type="submit" disabled={busy}>
              {busy ? "Menyimpan…" : "Simpan perbaikan"}
            </button>
          </div>
        </form>
      ) : null}
    </>
  );
}
