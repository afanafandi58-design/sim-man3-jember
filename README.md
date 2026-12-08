# Padan Siswa — MAN 3 Jember

Aplikasi **tersendiri** (bukan modul SIM) untuk memadankan data siswa dengan daftar resmi.

Kolom mengikuti header Excel **Daftar Siswa 2026/2027 Ganjil** persis:

No, Nama Lengkap, NISN, NIK, Tempat Lahir, Tanggal Lahir, Tingkat - Rombel, Umur, Status, Jenis Kelamin, Alamat, No Telepon, Kebutuhan Khusus, Disabilitas, Nomor KIP/PIP, Nama Ayah Kandung, Nama Ibu Kandung, Nama Wali.

- **Pengguna:** masukkan NISN → kolom kosong atau data terbaru → simpan menjadi Perbaikan 1, Perbaikan 2, …
- **Admin:** unggah Excel (menjadi pangkalan), lihat daftar dan jejak perbaikan, lihat siapa yang mengunggah, unduh data kembali.

Data siswa sungguhan tidak disimpan di git. Unggah berkas resmi di menu admin.

```bash
npm install
npm run dev
```
