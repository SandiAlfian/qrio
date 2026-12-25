-- C1.5b: Grant hak akses tabel (Supabase project ini TIDAK menerapkan
-- default privileges otomatis untuk tabel baru - terdeteksi saat verifikasi:
-- "permission denied for table packages" dari role anon).
-- RLS tetap yang membatasi baris; grant ini hanya membuka pintu peran.

-- Paket: publik dibaca (pra-ujian bisa dibuka sebelum login)
grant select on public.packages to anon, authenticated;

-- Profil: milik sendiri saja (dibatasi RLS)
grant select, insert, update on public.profiles to authenticated;

-- Attempts: baca/tulis milik sendiri (dibatasi RLS; transisi status via RPC di C3)
grant select, insert, update on public.attempts to authenticated;

-- Favorit: milik sendiri (dibatasi RLS)
grant select, insert, delete on public.favorites to authenticated;

-- Soal: klien HANYA lewat view exam_questions (tanpa kunci/pembahasan).
-- Base table questions sengaja TANPA grant (sudah di-revoke di migration 05).
grant select on public.exam_questions to anon, authenticated;
