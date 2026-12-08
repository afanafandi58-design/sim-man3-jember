create table if not exists siswa (
  id serial primary key,
  nisn text not null unique,
  nama text not null,
  kelas text not null,
  status text not null default 'belum',
  catatan text,
  validated_at timestamptz,
  validated_by_sub text,
  validated_by_name text,
  is_contoh boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_siswa_nama on siswa (nama);
create index if not exists idx_siswa_kelas on siswa (kelas);
create index if not exists idx_siswa_status on siswa (status);

create table if not exists validasi_audit (
  id serial primary key,
  siswa_id integer not null references siswa (id),
  status_lama text not null,
  status_baru text not null,
  catatan text,
  pemeriksa_sub text not null,
  pemeriksa_nama text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_siswa on validasi_audit (siswa_id, created_at desc);
