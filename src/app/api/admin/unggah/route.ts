import { NOSTORE, requireAdmin } from "../../../../lib/auth";
import { bacaUnggahan } from "../../../../lib/excel";
import { unggahMassal } from "../../../../lib/peserta";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (admin instanceof Response) return admin;

  const form = await request.formData();
  const file = form.get("berkas");
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "Pilih berkas Excel (.xlsx)." }, { status: 400, headers: NOSTORE });
  }
  if (file.size > 8_000_000) {
    return Response.json({ error: "Berkas terlalu besar." }, { status: 400, headers: NOSTORE });
  }

  const rows = await bacaUnggahan(await file.arrayBuffer());
  if (rows.length > 5000) {
    return Response.json({ error: "Terlalu banyak baris (maksimum 5.000)." }, { status: 400, headers: NOSTORE });
  }
  if (rows.length === 0) {
    return Response.json(
      { error: "Tidak ada baris siswa. Pastikan header kolom sama dengan templat resmi." },
      { status: 400, headers: NOSTORE },
    );
  }

  const result = await unggahMassal(rows, file.name.slice(0, 180), {
    sub: admin.sub,
    name: admin.name,
    email: admin.email,
    peran: "admin",
  });
  return Response.json(result, { headers: NOSTORE });
}
