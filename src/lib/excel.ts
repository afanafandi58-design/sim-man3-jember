import ExcelJS from "exceljs";
import { barisKosong, isiDariJson, KOLOM, normalisasiNisn, normalisasiTeks, type BarisSiswa } from "./kolom";

const CONTOH: BarisSiswa[] = [
  {
    No: "1",
    "Nama Lengkap": "Ahmad Fikri Contoh",
    NISN: "0010000001",
    NIK: "0000000000000001",
    "Tempat Lahir": "Jember",
    "Tanggal Lahir": "2009-03-12",
    "Tingkat - Rombel": "Kelas 11 - XI_A",
    Umur: "16 th, 9 bln",
    Status: "Aktif",
    "Jenis Kelamin": "Laki-laki",
    Alamat: "Jl. Contoh No. 1, Jombang, Jember",
    "No Telepon": "0",
    "Kebutuhan Khusus": "Tidak Ada",
    Disabilitas: "Tidak Ada",
    "Nomor KIP/PIP": "",
    "Nama Ayah Kandung": "Hasan Contoh",
    "Nama Ibu Kandung": "Siti Contoh",
    "Nama Wali": "Hasan Contoh",
  },
  {
    No: "2",
    "Nama Lengkap": "Siti Aisyah Contoh",
    NISN: "0010000002",
    NIK: "0000000000000002",
    "Tempat Lahir": "Jember",
    "Tanggal Lahir": "2009-07-21",
    "Tingkat - Rombel": "Kelas 11 - XI_B",
    Umur: "16 th, 5 bln",
    Status: "Aktif",
    "Jenis Kelamin": "Perempuan",
    Alamat: "Jl. Contoh No. 2, Jombang, Jember",
    "No Telepon": "0",
    "Kebutuhan Khusus": "Tidak Ada",
    Disabilitas: "Tidak Ada",
    "Nomor KIP/PIP": "",
    "Nama Ayah Kandung": "Budi Contoh",
    "Nama Ibu Kandung": "Aminah Contoh",
    "Nama Wali": "Budi Contoh",
  },
];

function nilaiSel(cell: ExcelJS.Cell): string {
  const value = cell.value;
  if (value instanceof Date) return normalisasiTeks(value);
  if (typeof value === "object" && value && "richText" in value) {
    return (value.richText as { text: string }[]).map((part) => part.text).join("");
  }
  return normalisasiTeks(value);
}

export async function bacaUnggahan(buffer: ArrayBuffer): Promise<BarisSiswa[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  const hasil: BarisSiswa[] = [];
  const seen = new Set<string>();

  for (const sheet of workbook.worksheets) {
    const headerRow = sheet.getRow(1);
    const index: Partial<Record<(typeof KOLOM)[number], number>> = {};
    headerRow.eachCell((cell, col) => {
      const nama = nilaiSel(cell);
      if ((KOLOM as readonly string[]).includes(nama)) {
        index[nama as (typeof KOLOM)[number]] = col;
      }
    });
    if (index.NISN == null || index["Nama Lengkap"] == null) continue;

    sheet.eachRow((row, number) => {
      if (number === 1) return;
      const baris = barisKosong();
      for (const kolom of KOLOM) {
        const col = index[kolom];
        if (col == null) continue;
        baris[kolom] = nilaiSel(row.getCell(col));
      }
      const nisn = normalisasiNisn(baris.NISN);
      if (!nisn && !baris["Nama Lengkap"]) return;
      baris.NISN = nisn;
      if (!nisn || seen.has(nisn)) return;
      seen.add(nisn);
      hasil.push(baris);
    });
  }

  return hasil;
}

async function tulisWorkbook(rows: BarisSiswa[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Padan Siswa MAN 3 Jember";
  const sheet = workbook.addWorksheet("DATA_SISWA");
  sheet.addRow([...KOLOM]);
  sheet.getRow(1).font = { bold: true };
  for (const row of rows) {
    sheet.addRow(KOLOM.map((kolom) => row[kolom]));
  }
  for (let i = 1; i <= KOLOM.length; i++) sheet.getColumn(i).width = 22;
  const buf = await workbook.xlsx.writeBuffer();
  return Buffer.from(buf);
}

export function buatTemplatKosong(): Promise<Buffer> {
  return tulisWorkbook([]);
}

export function buatTemplatContoh(): Promise<Buffer> {
  return tulisWorkbook(CONTOH);
}

export function buatUnduhan(rows: { data: unknown }[]): Promise<Buffer> {
  return tulisWorkbook(rows.map((row) => isiDariJson(row.data)));
}
