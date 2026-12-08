/** Header resmi Daftar Siswa 2026/2027 Ganjil — urutan dan ejaan harus sama persis. */
export const KOLOM = [
  "No",
  "Nama Lengkap",
  "NISN",
  "NIK",
  "Tempat Lahir",
  "Tanggal Lahir",
  "Tingkat - Rombel",
  "Umur",
  "Status",
  "Jenis Kelamin",
  "Alamat",
  "No Telepon",
  "Kebutuhan Khusus",
  "Disabilitas",
  "Nomor KIP/PIP",
  "Nama Ayah Kandung",
  "Nama Ibu Kandung",
  "Nama Wali",
] as const;

export type NamaKolom = (typeof KOLOM)[number];

export type BarisSiswa = Record<NamaKolom, string>;

export function barisKosong(nisn = ""): BarisSiswa {
  const row = {} as BarisSiswa;
  for (const kolom of KOLOM) row[kolom] = "";
  row.NISN = nisn;
  return row;
}

export function normalisasiNisn(value: string): string {
  return value.replace(/[^\d]/g, "").trim();
}

export function normalisasiTeks(value: unknown): string {
  if (value == null) return "";
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "object" && value !== null && "text" in value) {
    return normalisasiTeks((value as { text: unknown }).text);
  }
  if (typeof value === "object" && value !== null && "result" in value) {
    return normalisasiTeks((value as { result: unknown }).result);
  }
  let text = String(value).trim();
  if (text.startsWith("'")) text = text.slice(1);
  return text;
}

export function isiDariJson(raw: unknown): BarisSiswa {
  const row = barisKosong();
  let value: unknown = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return row;
    }
  }
  if (!value || typeof value !== "object") return row;
  const data = value as Record<string, unknown>;
  for (const kolom of KOLOM) {
    row[kolom] = normalisasiTeks(data[kolom]);
  }
  return row;
}
