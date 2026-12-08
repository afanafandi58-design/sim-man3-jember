import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { viewerFromHeaders } from "../../lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const viewer = await viewerFromHeaders(await headers());
  if (!viewer?.admin) redirect("/");
  return children;
}
