import { requireIdentity } from "../../../../../lib/identity";
import { setStatus, type Status } from "../../../../../lib/siswa";

export const dynamic = "force-dynamic";

const headers = { "cache-control": "private, no-store" };

function pemeriksaNama(identity: {
  kind: string;
  name: string;
  email: string;
}): string {
  const label = identity.name.trim() || identity.email.trim();
  return label || (identity.kind === "key" ? "Kunci API" : "Pemeriksa");
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) {
    return Response.json({ error: "Siswa tidak ditemukan." }, { status: 404, headers });
  }

  let body: { status?: string; catatan?: string };
  try {
    body = (await request.json()) as { status?: string; catatan?: string };
  } catch {
    return Response.json({ error: "Isian tidak valid." }, { status: 400, headers });
  }

  const status = body.status;
  if (status !== "valid" && status !== "tidak_valid") {
    return Response.json({ error: "Pilih Valid atau Tidak valid." }, { status: 400, headers });
  }

  const catatan = (body.catatan ?? "").trim();
  if (status === "tidak_valid" && catatan.length === 0) {
    return Response.json(
      { error: "Isi alasan jika status tidak valid." },
      { status: 400, headers },
    );
  }
  if (catatan.length > 500) {
    return Response.json({ error: "Alasan terlalu panjang." }, { status: 400, headers });
  }

  const updated = await setStatus(id, status as Status, catatan, {
    sub: identity.sub,
    nama: pemeriksaNama(identity),
  });
  if (!updated) {
    return Response.json({ error: "Siswa tidak ditemukan." }, { status: 404, headers });
  }
  return Response.json(updated, { headers });
}
