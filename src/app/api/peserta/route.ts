import { NOSTORE, requireViewer } from "../../../lib/auth";
import { barisKosong, isiDariJson, KOLOM, normalisasiNisn } from "../../../lib/kolom";
import { cariNisn, simpanBaris } from "../../../lib/peserta";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const nisn = normalisasiNisn(new URL(request.url).searchParams.get("nisn") ?? "");
  if (nisn.length < 5) {
    return Response.json({ error: "Masukkan NISN." }, { status: 400, headers: NOSTORE });
  }
  const found = await cariNisn(nisn);
  return Response.json(
    {
      found: Boolean(found),
      nisn,
      data: found?.data ?? barisKosong(nisn),
      perbaikan_ke: found?.perbaikan_ke ?? 0,
      updated_at: found?.updated_at ?? null,
      updated_by_name: found?.updated_by_name ?? null,
    },
    { headers: NOSTORE },
  );
}

export async function POST(request: Request) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;

  let body: { nisn?: string; data?: Record<string, string> };
  try {
    body = (await request.json()) as { nisn?: string; data?: Record<string, string> };
  } catch {
    return Response.json({ error: "Isian tidak valid." }, { status: 400, headers: NOSTORE });
  }

  const nisn = normalisasiNisn(body.nisn ?? body.data?.NISN ?? "");
  if (nisn.length < 5 || nisn.length > 20) {
    return Response.json({ error: "NISN wajib diisi." }, { status: 400, headers: NOSTORE });
  }

  const data = isiDariJson(body.data ?? {});
  data.NISN = nisn;
  if (!data["Nama Lengkap"].trim()) {
    return Response.json({ error: "Nama Lengkap wajib diisi." }, { status: 400, headers: NOSTORE });
  }
  for (const kolom of KOLOM) {
    if (data[kolom].length > 2000) {
      return Response.json({ error: `Kolom ${kolom} terlalu panjang.` }, { status: 400, headers: NOSTORE });
    }
  }

  const saved = await simpanBaris(data, {
    sub: viewer.sub,
    name: viewer.name,
    email: viewer.email,
    peran: viewer.admin ? "admin" : "pengguna",
  });
  return Response.json(saved, { headers: NOSTORE });
}
