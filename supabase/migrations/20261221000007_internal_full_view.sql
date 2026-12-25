-- ============================================================
-- MODE INTERNAL (22 Des 2026, amandemen scope Fase C):
-- login/register disembunyikan; sesi & hasil disimpan di localStorage.
-- Bank soal tetap di Supabase (anon bisa baca tanpa login).
--
-- View exam_questions TETAP jadi satu-satunya view yang dibaca
-- saat ujian berjalan (kunci tidak boleh dikirim ke klien sebelum
-- ujian selesai). View BARU di bawah ini berisi kunci+pembahasan
-- dan hanya diambil klien PASCA-Submit (hasil/pembahasan/pendalaman).
--
-- Untuk mode global (multiuser): view ini harus di-revoke lagi dan
-- kunci kembali hanya via RPC review yang ter-auth — lihat
-- docs/auth-global-plan.md.
-- ============================================================
create view public.exam_questions_full as
  select id, package_id, category, submateri, material_slug, text, options,
         correct_option_id, explanation, source, verified, order_index, created_at
  from public.questions;

grant select on public.exam_questions_full to anon, authenticated;
