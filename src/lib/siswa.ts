import { sql } from "./db";
import { ensureSeed } from "./seed";

export type Status = "belum" | "valid" | "tidak_valid";

export type Siswa = {
  id: number;
  nisn: string;
  nama: string;
  kelas: string;
  status: Status;
  catatan: string | null;
  validated_at: string | null;
  validated_by_name: string | null;
  is_contoh: boolean;
};

export type Audit = {
  id: number;
  status_lama: string;
  status_baru: string;
  catatan: string | null;
  pemeriksa_nama: string;
  created_at: string;
};

export type Ringkasan = {
  total: number;
  belum: number;
  valid: number;
  tidak_valid: number;
};

function isStatus(value: string): value is Status {
  return value === "belum" || value === "valid" || value === "tidak_valid";
}

export function statusLabel(status: string): string {
  if (status === "valid") return "Valid";
  if (status === "tidak_valid") return "Tidak valid";
  return "Belum dicek";
}

export async function ringkasan(): Promise<Ringkasan> {
  await ensureSeed();
  const rows = await sql<{ status: string; n: string }>(
    "select status, count(*)::text as n from siswa group by status",
  );
  const counts: Ringkasan = { total: 0, belum: 0, valid: 0, tidak_valid: 0 };
  for (const row of rows) {
    const n = Number(row.n);
    counts.total += n;
    if (row.status === "belum") counts.belum = n;
    if (row.status === "valid") counts.valid = n;
    if (row.status === "tidak_valid") counts.tidak_valid = n;
  }
  return counts;
}

export async function cariSiswa(q: string, status: string): Promise<Siswa[]> {
  await ensureSeed();
  const query = q.trim();
  const params: unknown[] = [];
  const where: string[] = [];
  if (query) {
    params.push(`%${query}%`);
    const i = params.length;
    where.push(`(nisn ilike $${i} or nama ilike $${i} or kelas ilike $${i})`);
  }
  if (isStatus(status)) {
    params.push(status);
    where.push(`status = $${params.length}`);
  }
  const filter = where.length ? `where ${where.join(" and ")}` : "";
  return sql<Siswa>(
    `select id, nisn, nama, kelas, status, catatan, validated_at::text, validated_by_name, is_contoh
     from siswa ${filter} order by kelas, nama`,
    params,
  );
}

export async function getSiswa(id: number): Promise<Siswa | null> {
  await ensureSeed();
  const rows = await sql<Siswa>(
    `select id, nisn, nama, kelas, status, catatan, validated_at::text, validated_by_name, is_contoh
     from siswa where id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function getAudit(siswaId: number): Promise<Audit[]> {
  return sql<Audit>(
    `select id, status_lama, status_baru, catatan, pemeriksa_nama, created_at::text
     from validasi_audit where siswa_id = $1 order by created_at desc, id desc`,
    [siswaId],
  );
}

export async function setStatus(
  id: number,
  status: Status,
  catatan: string,
  pemeriksa: { sub: string; nama: string },
): Promise<Siswa | null> {
  const current = await getSiswa(id);
  if (!current) return null;
  if (current.status === status && (current.catatan ?? "") === catatan) {
    return current;
  }
  await sql(
    `insert into validasi_audit (siswa_id, status_lama, status_baru, catatan, pemeriksa_sub, pemeriksa_nama)
     values ($1, $2, $3, $4, $5, $6)`,
    [id, current.status, status, catatan || null, pemeriksa.sub, pemeriksa.nama],
  );
  const rows = await sql<Siswa>(
    `update siswa
     set status = $2,
         catatan = $3,
         validated_at = now(),
         validated_by_sub = $4,
         validated_by_name = $5,
         updated_at = now()
     where id = $1
     returning id, nisn, nama, kelas, status, catatan, validated_at::text, validated_by_name, is_contoh`,
    [id, status, catatan || null, pemeriksa.sub, pemeriksa.nama],
  );
  return rows[0] ?? null;
}
