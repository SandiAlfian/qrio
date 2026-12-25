-- C1: Drop skema Blooket lama + bangun skema Try Out SKD CPNS
-- Aturan: setiap soal wajib punya source + verified; kunci (correct_option_id)
-- dan explanation TIDAK diekspos ke klien lewat tabel — hanya lewat view
-- exam_questions (tanpa kunci) dan (di C3) RPC review untuk attempt submitted.

-- ============================================================
-- 1. DROP skema lama (sudah tidak dipakai setelah pivot SKD)
-- ============================================================
drop table if exists public.user_progress cascade;
drop table if exists public.questions cascade;
drop table if exists public.quizzes cascade;
drop table if exists public.profiles cascade;

-- ============================================================
-- 2. SKEMA BARU
-- ============================================================

-- Profil (nama tampil dari form register)
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Paket try out (1 paket = kumpulan soal)
create table public.packages (
  id text primary key,                    -- slug, mis. "paket-contoh-01"
  title text not null,
  description text not null default '',
  is_sample boolean not null default false,
  duration_seconds integer not null default 6000,  -- 100 menit (SKD)
  created_at timestamptz not null default now()
);

-- Bank soal
create table public.questions (
  id text primary key,                    -- id stabil, mis. "twk-c01"
  package_id text not null references public.packages (id) on delete cascade,
  category text not null check (category in ('TWK', 'TIU', 'TKP')),
  submateri text not null,                -- nama submateri kisi-kisi 674/2026
  material_slug text not null,            -- "Pelayanan Publik" -> "pelayanan-publik"
  text text not null,
  options jsonb not null,                 -- [{id: a..e, text, score? 1-5 utk TKP}]
  correct_option_id text,                 -- NULL untuk TKP (skor opsi, tanpa kunci tunggal)
  explanation jsonb,                      -- {concept, steps[], tip, optionNotes{}, materialSlug}
  source text not null,                   -- WAJIB: asal soal (URL repo / original-qrio)
  verified boolean not null default false,-- WAJIB: false kecuali sudah diverifikasi manual
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  constraint questions_tkp_no_single_key check (
    (category = 'TKP' and correct_option_id is null)
    or (category <> 'TKP' and correct_option_id is not null)
  ),
  constraint questions_has_source check (length(trim(source)) > 0)
);

create index questions_package_idx on public.questions (package_id, order_index);
create index questions_submateri_idx on public.questions (material_slug);

-- Sesi/riwayat ujian (struktur siap timer server: expires_at di DB)
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  package_id text not null references public.packages (id) on delete restrict,
  filter jsonb,                           -- {kategori?, submateri?} atau null (penuh)
  answers jsonb not null default '{}'::jsonb,   -- {questionId: optionId}
  flags jsonb not null default '{}'::jsonb,     -- {questionId: true} penanda ragu
  status text not null default 'in_progress'
    check (status in ('in_progress', 'submitted', 'expired')),
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  duration_seconds integer not null,
  elapsed_seconds integer,                -- diisi server saat submit
  created_at timestamptz not null default now()
);

create index attempts_user_idx on public.attempts (user_id, created_at desc);

-- Soal favorit
create table public.favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id text not null references public.questions (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

-- updated_at helper
create or replace function public.handle_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

create trigger handle_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 3. VIEW AMAN: soal TANPA kunci & TANPA pembahasan
--    Klien (browser) hanya boleh membaca view ini.
-- ============================================================
create view public.exam_questions as
  select id, package_id, category, submateri, material_slug, text, options, order_index
  from public.questions;

-- Base table: klien TIDAK dapat akses langsung (tidak ada policy, di-revoke)
revoke all on public.questions from anon, authenticated;
grant select on public.exam_questions to anon, authenticated;

-- ============================================================
-- 4. ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles enable row level security;
alter table public.packages enable row level security;
alter table public.questions enable row level security;
alter table public.attempts enable row level security;
alter table public.favorites enable row level security;

-- profiles: milik sendiri
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- packages: publik (pra-ujian bisa dibuka sebelum login)
create policy "packages_select_public" on public.packages
  for select using (true);

-- questions: tidak ada policy untuk klien (akses hanya via exam_questions)
-- attempts: baca milik sendiri; tulis hanya selama in_progress;
--   transisi submitted/expired harus lewat RPC server (dibuat di C3) —
--   klien tidak bisa menandai sendiri statusnya (dicek with check).
create policy "attempts_select_own" on public.attempts
  for select using (auth.uid() = user_id);
create policy "attempts_insert_own" on public.attempts
  for insert with check (auth.uid() = user_id and status = 'in_progress');
create policy "attempts_update_own_in_progress" on public.attempts
  for update using (auth.uid() = user_id and status = 'in_progress')
  with check (auth.uid() = user_id and status = 'in_progress');

-- favorites: milik sendiri
create policy "favorites_select_own" on public.favorites
  for select using (auth.uid() = user_id);
create policy "favorites_insert_own" on public.favorites
  for insert with check (auth.uid() = user_id);
create policy "favorites_delete_own" on public.favorites
  for delete using (auth.uid() = user_id);
