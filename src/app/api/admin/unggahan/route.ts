import { NOSTORE, requireAdmin } from "../../../../lib/auth";
import { daftarUnggahan } from "../../../../lib/peserta";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (admin instanceof Response) return admin;
  return Response.json(await daftarUnggahan(), { headers: NOSTORE });
}
