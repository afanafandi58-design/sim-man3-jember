import { NOSTORE, requireViewer } from "../../../lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  return Response.json(viewer, { headers: NOSTORE });
}
