import { sql } from "./db";
import { type BarisSiswa, isiDariJson, KOLOM, type NamaKolom } from "./kolom";

export type Peserta = {
  id: number;
  nisn: string;
  data: BarisSiswa;
  perbaikan_ke: number;
  updated_at: string;
  updated_by_name: string | null;
};

export type Perbaikan = {
  id: number;
  peserta_id: number;
  nisn: string;
  nama: string;
  nomor: number;
  perubahan: Record<string, { lama: string; baru: string }>;
  pemeriksa_nama: string;
  peran: string;
  created_at: string;
};

export type Unggahan = {
  id: number;
  nama_berkas: string;
  jumlah_baris: number;
  jumlah_baru: number;
  jumlah_diperbarui: number;
  pengunggah_nama: string;
  created_at: string;
};

type Actor = { sub: string; name: string; email: string; peran: "admin" | "pengguna" };

export async function cariNisn(nisn: string): Promise<Peserta | null> {
  const rows = await sql<{
    id: number;
    nisn: string;
    data: unknown;
    perbaikan_ke: number;
    updated_at: string;
    updated_by_name: string | null;
  }>(
    `select id, nisn, data, perbaikan_ke, updated_at::text, updated_by_name
     from peserta where nisn = $1`,
    [nisn],
  );
  const row = rows[0];
  if (!row) return null;
  return { ...row, data: isiDariJson(row.data) };
}

export async function daftarPeserta(): Promise<Peserta[]> {
  const rows = await sql<{
    id: number;
    nisn: string;
    data: unknown;
    perbaikan_ke: number;
    updated_at: string;
    updated_by_name: string | null;
  }>(
    `select id, nisn, data, perbaikan_ke, updated_at::text, updated_by_name
     from peserta
     order by data->>'Tingkat - Rombel', data->>'Nama Lengkap'`,
  );
  return rows.map((row) => ({ ...row, data: isiDariJson(row.data) }));
}

export async function daftarUnggahan(): Promise<Unggahan[]> {
  return sql<Unggahan>(
    `select id, nama_berkas, jumlah_baris, jumlah_baru, jumlah_diperbarui,
            pengunggah_nama, created_at::text
     from unggahan order by created_at desc, id desc`,
  );
}

export async function daftarPerbaikan(): Promise<Perbaikan[]> {
  const rows = await sql<{
    id: number;
    peserta_id: number;
    nisn: string;
    nama: string;
    nomor: number;
    perubahan: unknown;
    pemeriksa_nama: string;
    peran: string;
    created_at: string;
  }>(
    `select p.id, p.peserta_id, s.nisn,
            coalesce(s.data->>'Nama Lengkap','') as nama,
            p.nomor, p.perubahan, p.pemeriksa_nama, p.peran, p.created_at::text
     from perbaikan p
     join peserta s on s.id = p.peserta_id
     order by p.created_at desc, p.id desc
     limit 200`,
  );
  return rows.map((row) => ({
    ...row,
    perubahan: (row.perubahan ?? {}) as Perbaikan["perubahan"],
  }));
}

function beda(lama: BarisSiswa, baru: BarisSiswa): Record<string, { lama: string; baru: string }> {
  const perubahan: Record<string, { lama: string; baru: string }> = {};
  for (const kolom of KOLOM) {
    if ((lama[kolom] ?? "") !== (baru[kolom] ?? "")) {
      perubahan[kolom] = { lama: lama[kolom] ?? "", baru: baru[kolom] ?? "" };
    }
  }
  return perubahan;
}

export async function simpanBaris(baru: BarisSiswa, actor: Actor): Promise<Peserta> {
  const nisn = baru.NISN;
  const existing = await cariNisn(nisn);
  const lama = existing?.data ?? (isiDariJson({}) as BarisSiswa);
  lama.NISN = existing?.nisn ?? "";
  const perubahan = beda(existing ? lama : (isiDariJson({}) as BarisSiswa), baru);
  if (existing && Object.keys(perubahan).length === 0) {
    return existing;
  }

  if (!existing) {
    const inserted = await sql<{ id: number }>(
      `insert into peserta (nisn, data, perbaikan_ke, updated_at, updated_by_sub, updated_by_name)
       values ($1, $2::jsonb, 1, now(), $3, $4)
       returning id`,
      [nisn, JSON.stringify(baru), actor.sub, actor.name],
    );
    const id = inserted[0].id;
    await sql(
      `insert into perbaikan (peserta_id, nomor, perubahan, pemeriksa_sub, pemeriksa_nama, pemeriksa_email, peran)
       values ($1, 1, $2::jsonb, $3, $4, $5, $6)`,
      [id, JSON.stringify(perubahan), actor.sub, actor.name, actor.email, actor.peran],
    );
    return (await cariNisn(nisn))!;
  }

  const nomor = existing.perbaikan_ke + 1;
  await sql(
    `update peserta
     set data = $2::jsonb, perbaikan_ke = $3, updated_at = now(),
         updated_by_sub = $4, updated_by_name = $5
     where id = $1`,
    [existing.id, JSON.stringify(baru), nomor, actor.sub, actor.name],
  );
  await sql(
    `insert into perbaikan (peserta_id, nomor, perubahan, pemeriksa_sub, pemeriksa_nama, pemeriksa_email, peran)
     values ($1, $2, $3::jsonb, $4, $5, $6, $7)`,
    [existing.id, nomor, JSON.stringify(perubahan), actor.sub, actor.name, actor.email, actor.peran],
  );
  return (await cariNisn(nisn))!;
}

export async function unggahMassal(
  rows: BarisSiswa[],
  namaBerkas: string,
  actor: Actor,
): Promise<{ jumlah: number; baru: number; diperbarui: number }> {
  let baru = 0;
  let diperbarui = 0;
  for (const row of rows) {
    const existing = await cariNisn(row.NISN);
    if (existing) {
      await sql(
        `update peserta
         set data = $2::jsonb, updated_at = now(), updated_by_sub = $3, updated_by_name = $4
         where id = $1`,
        [existing.id, JSON.stringify(row), actor.sub, actor.name],
      );
      diperbarui++;
    } else {
      await sql(
        `insert into peserta (nisn, data, perbaikan_ke, updated_at, updated_by_sub, updated_by_name)
         values ($1, $2::jsonb, 0, now(), $3, $4)`,
        [row.NISN, JSON.stringify(row), actor.sub, actor.name],
      );
      baru++;
    }
  }
  await sql(
    `insert into unggahan (
       nama_berkas, jumlah_baris, jumlah_baru, jumlah_diperbarui,
       pengunggah_sub, pengunggah_nama, pengunggah_email
     ) values ($1,$2,$3,$4,$5,$6,$7)`,
    [namaBerkas, rows.length, baru, diperbarui, actor.sub, actor.name, actor.email],
  );
  return { jumlah: rows.length, baru, diperbarui };
}

export function ringkasNama(data: BarisSiswa, kolom: NamaKolom): string {
  return data[kolom] || "—";
}
