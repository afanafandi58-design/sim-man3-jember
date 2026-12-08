import { NOSTORE, requireAdmin } from "../../../../lib/auth";
import { daftarPeserta } from "../../../../lib/peserta";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (admin instanceof Response) return admin;
  const daftar = await daftarPeserta();
  return Response.json(
    daftar.map((row) => ({
      id: row.id,
      nisn: row.nisn,
      nama: row.data["Nama Lengkap"],
      rombel: row.data["Tingkat - Rombel"],
      status: row.data.Status,
      perbaikan_ke: row.perbaikan_ke,
      updated_by_name: row.updated_by_name,
      updated_at: row.updated_at,
    })),
    { headers: NOSTORE },
  );
}
