create table if not exists peserta (
  id serial primary key,
  nisn text not null unique,
  data jsonb not null,
  perbaikan_ke integer not null default 0,
  updated_at timestamptz not null default now(),
  updated_by_sub text,
  updated_by_name text
);

create index if not exists idx_peserta_nisn on peserta (nisn);
create index if not exists idx_peserta_perbaikan on peserta (perbaikan_ke);

create table if not exists unggahan (
  id serial primary key,
  nama_berkas text not null,
  jumlah_baris integer not null default 0,
  jumlah_baru integer not null default 0,
  jumlah_diperbarui integer not null default 0,
  pengunggah_sub text not null,
  pengunggah_nama text not null,
  pengunggah_email text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists perbaikan (
  id serial primary key,
  peserta_id integer not null references peserta (id),
  nomor integer not null,
  perubahan jsonb not null,
  pemeriksa_sub text not null,
  pemeriksa_nama text not null,
  pemeriksa_email text not null default '',
  peran text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_perbaikan_nomor on perbaikan (peserta_id, nomor);
create index if not exists idx_perbaikan_waktu on perbaikan (created_at desc);
