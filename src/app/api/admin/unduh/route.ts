import { NOSTORE, requireAdmin } from "../../../../lib/auth";
import { buatTemplatContoh, buatTemplatKosong, buatUnduhan } from "../../../../lib/excel";
import { daftarPeserta } from "../../../../lib/peserta";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (admin instanceof Response) return admin;
  const jenis = new URL(request.url).searchParams.get("jenis") ?? "data";
  let buffer: Buffer;
  let nama = "Padan_Siswa_MAN3_Jember.xlsx";
  if (jenis === "templat") {
    buffer = await buatTemplatKosong();
    nama = "Templat_Padan_Siswa.xlsx";
  } else if (jenis === "contoh") {
    buffer = await buatTemplatContoh();
    nama = "Contoh_Padan_Siswa.xlsx";
  } else {
    buffer = await buatUnduhan(await daftarPeserta());
  }
  return new Response(new Uint8Array(buffer), {
    headers: {
      ...NOSTORE,
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="${nama}"`,
    },
  });
}
