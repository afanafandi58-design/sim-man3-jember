import { sql } from "./db";

const FIXTURES = [
  { nisn: "0010000001", nama: "Ahmad Fikri Contoh", kelas: "X.A", status: "valid" },
  { nisn: "0010000002", nama: "Siti Aisyah Contoh", kelas: "X.B", status: "belum" },
  { nisn: "0010000003", nama: "Muhammad Rizki Contoh", kelas: "XI.A", status: "tidak_valid" },
  { nisn: "0010000004", nama: "Nurul Hidayah Contoh", kelas: "XI.B", status: "belum" },
  { nisn: "0010000005", nama: "Budi Santoso Contoh", kelas: "XII.A", status: "valid" },
  { nisn: "0010000006", nama: "Fatimah Zahra Contoh", kelas: "XII.B", status: "belum" },
] as const;

const cache = globalThis as unknown as { seedPromise?: Promise<void> };

export async function ensureSeed(): Promise<void> {
  cache.seedPromise ??= seedOnce().catch((error: unknown) => {
    cache.seedPromise = undefined;
    throw error;
  });
  await cache.seedPromise;
}

async function seedOnce(): Promise<void> {
  const rows = await sql<{ n: string }>("select count(*)::text as n from siswa");
  if (Number(rows[0]?.n ?? "0") > 0) return;
  for (const item of FIXTURES) {
    await sql(
      "insert into siswa (nisn, nama, kelas, status, is_contoh) values ($1, $2, $3, $4, true) on conflict (nisn) do nothing",
      [item.nisn, item.nama, item.kelas, item.status],
    );
  }
  await sql(
    `insert into validasi_audit (siswa_id, status_lama, status_baru, catatan, pemeriksa_sub, pemeriksa_nama)
     select id, 'belum', status, 'Status awal data contoh', 'seed', 'Data contoh'
     from siswa
     where status <> 'belum'
       and not exists (select 1 from validasi_audit a where a.siswa_id = siswa.id)`,
  );
}
