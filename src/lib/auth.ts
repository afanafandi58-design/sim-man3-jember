import { getIdentity, requireIdentity, requireTeamRole } from "./identity";

export const NOSTORE = { "cache-control": "private, no-store" };

export type Viewer = {
  sub: string;
  name: string;
  email: string;
  admin: boolean;
  simulated: boolean;
};

function label(identity: { kind: string; name: string; email: string }): string {
  return identity.name.trim() || identity.email.trim() || (identity.kind === "key" ? "Kunci API" : "Pengguna");
}

export function isAdmin(identity: {
  kind: string;
  appVisibility: string;
  teamRole?: string;
}): boolean {
  if (identity.kind !== "person") return false;
  if (identity.appVisibility === "private") return true;
  return identity.appVisibility === "team" && identity.teamRole === "admin";
}

export async function viewerFromHeaders(headerList: Headers): Promise<Viewer | null> {
  const identity = await getIdentity(headerList);
  if (!identity.verified || identity.kind === "key") return null;
  return {
    sub: identity.sub,
    name: label(identity),
    email: identity.email,
    admin: isAdmin(identity),
    simulated: identity.simulated,
  };
}

export async function requireViewer(request: Request): Promise<Viewer | Response> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (identity.kind === "key") {
    return Response.json(
      { error: "Akses kunci API tidak dipakai di halaman ini." },
      { status: 403, headers: NOSTORE },
    );
  }
  return {
    sub: identity.sub,
    name: label(identity),
    email: identity.email,
    admin: isAdmin(identity),
    simulated: identity.simulated,
  };
}

export async function requireAdmin(request: Request): Promise<Viewer | Response> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (identity.kind === "key") {
    return Response.json(
      { error: "Akses kunci API tidak dipakai di halaman ini." },
      { status: 403, headers: NOSTORE },
    );
  }
  if (identity.appVisibility === "private") {
    return {
      sub: identity.sub,
      name: label(identity),
      email: identity.email,
      admin: true,
      simulated: identity.simulated,
    };
  }
  const admin = requireTeamRole(identity, ["admin"]);
  if (admin instanceof Response) return admin;
  return {
    sub: admin.sub,
    name: label(admin),
    email: admin.email,
    admin: true,
    simulated: admin.simulated,
  };
}
