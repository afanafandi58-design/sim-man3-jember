import { UnggahForm } from "../../../components/unggah-form";

export const dynamic = "force-dynamic";

export default function UnggahPage() {
  return (
    <>
      <span className="eyebrow">Menu admin</span>
      <h1>Unggah menjadi pangkalan</h1>
      <p className="lede">
        Berkas Excel sekolah adalah sumber data. Header kolom tidak boleh diubah. Siapa yang
        mengunggah tercatat, dan data dapat diunduh kembali kapan saja.
      </p>
      <UnggahForm />
    </>
  );
}
