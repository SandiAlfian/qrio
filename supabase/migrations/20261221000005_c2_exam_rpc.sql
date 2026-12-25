-- C2: lapisan server ujian + penilaian di server.
--
-- Aturan keamanan (Fase C):
--   * attempts TIDAK dapat ditulis langsung dari klien (grant dicabut) ->
--     semua lewat RPC SECURITY DEFINER: start_attempt / save_attempt_answers /
--     submit_attempt.
--   * Kunci + pembahasan hanya keluar lewat get_attempt_review untuk attempt
--     berstatus submitted/expired milik pemanggil (ujiannya sudah selesai).
--   * Timer: expires_at dihitung dari clock SERVER saat start; submit
--     memutuskan submitted vs expired berdasarkan clock SERVER.
--   * score_attempt = mirror src/lib/scoring.ts (KepmenPANRB 674/2026);
--     di-assert oleh blok DO di bagian bawah migration ini.

-- ============================================================
-- 1. Fungsi skoring murni (hanya untuk pemanggilan server)
-- ============================================================
create or replace function public.score_attempt(p_answers jsonb, p_questions jsonb)
returns jsonb
language sql
immutable
set search_path = public
as $$
with elems as (
  select
    t.ord,
    e ->> 'id' as id,
    e ->> 'category' as category,
    e ->> 'submateri' as submateri,
    e -> 'options' as options,
    e ->> 'correct_option_id' as correct_option_id,
    coalesce(p_answers, '{}'::jsonb) ->> (e ->> 'id') as selected
  from jsonb_array_elements(p_questions) with ordinality as t(e, ord)
),
scored as (
  select
    ord, id, category, submateri, selected,
    case
      when selected is null then 0
      when category = 'TKP' then coalesce((
        select (o ->> 'score')::int
        from jsonb_array_elements(options) as o
        where o ->> 'id' = selected
        limit 1
      ), 0)
      when selected = correct_option_id then 5
      else 0
    end as score
  from elems
),
final as (
  select
    *,
    case
      when selected is null then 'unanswered'
      when score = 5 then 'correct'
      else 'incorrect'
    end as verdict
  from scored
),
questions_json as (
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'questionId', id,
      'category', category,
      'submateri', submateri,
      'score', score,
      'verdict', verdict,
      'selectedOptionId', selected
    ) order by ord
  ), '[]'::jsonb) as v
  from final
),
categories_json as (
  select coalesce(jsonb_agg(cat_row order by ord), '[]'::jsonb) as v
  from (
    select
      s.ord,
      jsonb_build_object(
        'category', s.category,
        'score', coalesce(f.score_sum, 0),
        'maxScore', s.max_score,
        'threshold', s.threshold,
        'passed', coalesce(f.score_sum, 0) >= s.threshold,
        'correct', coalesce(f.correct_n, 0),
        'incorrect', coalesce(f.incorrect_n, 0),
        'unanswered', coalesce(f.unanswered_n, 0)
      ) as cat_row
    from (values ('TWK', 1, 150, 65), ('TIU', 2, 175, 80), ('TKP', 3, 225, 166))
      as s(category, ord, max_score, threshold)
    left join (
      select
        category,
        sum(score) as score_sum,
        count(*) filter (where verdict = 'correct') as correct_n,
        count(*) filter (where verdict = 'incorrect') as incorrect_n,
        count(*) filter (where verdict = 'unanswered') as unanswered_n
      from final
      group by category
    ) f on f.category = s.category
  ) t
),
summary as (
  select
    coalesce((select sum(score) from final), 0)::int as total_score,
    -- Lulus = SEMUA kategori yang benar-benar ada soalnya lolos ambang
    -- (kumpulan kategori hadir = yang muncul di `final`).
    coalesce((
      select bool_and(score >= threshold)
      from (
        select sum(f.score) as score, s.threshold
        from final f
        join (values ('TWK', 65), ('TIU', 80), ('TKP', 166)) as s(cat, threshold)
          on f.category = s.cat
        group by f.category, s.threshold
      ) present
    ), false) as passed
)
select jsonb_build_object(
  'categories', (select v from categories_json),
  'totalScore', (select total_score from summary),
  'maxScore', 550,
  'passed', (select passed from summary),
  'questions', (select v from questions_json)
);
$$;

revoke execute on function public.score_attempt(jsonb, jsonb) from public, anon, authenticated;

-- ============================================================
-- 2. RPC percobaan (attempt)
-- ============================================================

-- Mulai percobaan baru. p_restart=true membuang percobaan in_progress yang
-- sama (paket + filter) dulu — sesuai perilaku "mulai dari awal" di UI.
-- Durasi diambil dari paket (bukan dari klien).
create or replace function public.start_attempt(
  p_package_id text,
  p_filter jsonb default null,
  p_restart boolean default false
) returns public.attempts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_duration integer;
  v_row public.attempts;
begin
  if v_uid is null then
    raise exception 'belum login' using errcode = '42501';
  end if;

  select p.duration_seconds into v_duration
  from public.packages p where p.id = p_package_id;
  if v_duration is null then
    raise exception 'paket tidak ditemukan' using errcode = 'P0002';
  end if;

  if p_restart then
    delete from public.attempts a
    where a.user_id = v_uid
      and a.status = 'in_progress'
      and a.package_id = p_package_id
      and a.filter is not distinct from p_filter;
  end if;

  insert into public.attempts (user_id, package_id, filter, duration_seconds, started_at, expires_at)
  values (v_uid, p_package_id, p_filter, v_duration, now(), now() + make_interval(secs => v_duration))
  returning * into v_row;

  return v_row;
end;
$$;

-- Simpan jawaban/ragu selama ujian berjalan (autosave). Hanya in_progress.
create or replace function public.save_attempt_answers(
  p_attempt_id uuid,
  p_answers jsonb,
  p_flags jsonb
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'belum login' using errcode = '42501';
  end if;

  update public.attempts
  set answers = coalesce(p_answers, '{}'::jsonb),
      flags = coalesce(p_flags, '{}'::jsonb)
  where id = p_attempt_id
    and user_id = auth.uid()
    and status = 'in_progress';

  if not found then
    raise exception 'sesi tidak aktif' using errcode = 'P0002';
  end if;
end;
$$;

-- Kirim ujian. Idempoten: bila sudah pernah dikirim, kembalikan baris apa
-- adanya. Status & elapsed ditentukan clock SERVER (timer tervalidasi server).
create or replace function public.submit_attempt(
  p_attempt_id uuid,
  p_answers jsonb default null,
  p_flags jsonb default null
) returns public.attempts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.attempts;
  v_now timestamptz := now();
  v_questions jsonb;
begin
  if v_uid is null then
    raise exception 'belum login' using errcode = '42501';
  end if;

  select * into v_row
  from public.attempts
  where id = p_attempt_id and user_id = v_uid
  for update;

  if not found then
    raise exception 'percobaan tidak ditemukan' using errcode = 'P0002';
  end if;

  if v_row.status <> 'in_progress' then
    return v_row; -- sudah pernah kirim: idempoten
  end if;

  -- Kumpulkan soal sesuai paket + filter percobaan (kunci ikut: server).
  select coalesce(jsonb_agg(to_jsonb(q) order by q.order_index, q.id), '[]'::jsonb)
  into v_questions
  from public.questions q
  where q.package_id = v_row.package_id
    and (v_row.filter ->> 'kategori' is null or q.category = v_row.filter ->> 'kategori')
    and (v_row.filter ->> 'submateri' is null or q.material_slug = v_row.filter ->> 'submateri');

  v_row.answers := coalesce(p_answers, v_row.answers, '{}'::jsonb);
  v_row.flags := coalesce(p_flags, v_row.flags, '{}'::jsonb);
  v_row.status := case when v_now > v_row.expires_at then 'expired' else 'submitted' end;
  v_row.submitted_at := v_now;
  v_row.elapsed_seconds := greatest(0, least(
    v_row.duration_seconds,
    extract(epoch from v_now - v_row.started_at)::int
  ));
  v_row.result := public.score_attempt(v_row.answers, v_questions);

  update public.attempts a
  set answers = v_row.answers,
      flags = v_row.flags,
      status = v_row.status,
      submitted_at = v_row.submitted_at,
      elapsed_seconds = v_row.elapsed_seconds,
      result = v_row.result
  where a.id = v_row.id;

  return v_row;
end;
$$;

-- Ambil data pembahasan: attempt + soal LENGKAP (kunci + penjelasan).
-- Hanya untuk percobaan milik pemanggil yang sudah selesai.
create or replace function public.get_attempt_review(p_attempt_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.attempts;
begin
  if v_uid is null then
    raise exception 'belum login' using errcode = '42501';
  end if;

  select * into v_row
  from public.attempts
  where id = p_attempt_id and user_id = v_uid;

  if not found then
    raise exception 'percobaan tidak ditemukan' using errcode = 'P0002';
  end if;

  if v_row.status = 'in_progress' then
    raise exception 'percobaan belum selesai' using errcode = 'P0003';
  end if;

  return jsonb_build_object(
    'attempt', to_jsonb(v_row) - 'user_id',
    'questions', (
      select coalesce(jsonb_agg(to_jsonb(q) order by q.order_index, q.id), '[]'::jsonb)
      from public.questions q
      where q.package_id = v_row.package_id
        and (v_row.filter ->> 'kategori' is null or q.category = v_row.filter ->> 'kategori')
        and (v_row.filter ->> 'submateri' is null or q.material_slug = v_row.filter ->> 'submateri')
    )
  );
end;
$$;

-- Soal satu material untuk halaman pendalaman.
-- Kunci + penjelasan hanya diberikan bila pemanggil LOGIN dan tidak sedang
-- punya ujian in_progress (mencegah curi jawaban di tengah ujian).
create or replace function public.get_study_questions(p_material_slug text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_keys boolean;
begin
  v_keys := v_uid is not null and not exists (
    select 1 from public.attempts a
    where a.user_id = v_uid and a.status = 'in_progress'
  );

  return jsonb_build_object(
    'keysAllowed', v_keys,
    'questions', (
      select coalesce(jsonb_agg(
        case
          when v_keys then to_jsonb(q)
          else to_jsonb(q) - 'correct_option_id' - 'explanation'
        end
        order by q.package_id, q.order_index, q.id
      ), '[]'::jsonb)
      from public.questions q
      where q.material_slug = p_material_slug
    )
  );
end;
$$;

-- ============================================================
-- 3. Grant: klien HANYA boleh memanggil RPC yang berikut
-- ============================================================
revoke execute on function public.start_attempt(text, jsonb, boolean) from public, anon;
revoke execute on function public.save_attempt_answers(uuid, jsonb, jsonb) from public, anon;
revoke execute on function public.submit_attempt(uuid, jsonb, jsonb) from public, anon;
revoke execute on function public.get_attempt_review(uuid) from public, anon;
revoke execute on function public.get_study_questions(text) from public, anon;

grant execute on function public.start_attempt(text, jsonb, boolean) to authenticated;
grant execute on function public.save_attempt_answers(uuid, jsonb, jsonb) to authenticated;
grant execute on function public.submit_attempt(uuid, jsonb, jsonb) to authenticated;
grant execute on function public.get_attempt_review(uuid) to authenticated;
grant execute on function public.get_study_questions(text) to anon, authenticated;

-- Tulis attempt HANYA lewat RPC (baca tetap lewat RLS milik sendiri).
revoke insert, update, delete on public.attempts from anon, authenticated;

-- ============================================================
-- 4. Assert: skoring SQL = mirror skoring TypeScript
--    (dijalankan sekali saat migration diterapkan)
-- ============================================================
do $$
declare
  v_twk jsonb;
  v_tiu jsonb;
  v_tkp jsonb;
  v_all jsonb;
  v_r jsonb;
begin
  -- 30 soal TWK (kunci 'a'), 35 soal TIU (kunci 'a'), 45 soal TKP (skor a=5,b=4,c=3,d=2,e=1)
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', 'twk-' || i, 'category', 'TWK', 'submateri', 'Nasionalisme',
    'options', jsonb_build_array(
      jsonb_build_object('id', 'a', 'text', 'A'),
      jsonb_build_object('id', 'b', 'text', 'B')),
    'correct_option_id', 'a') order by i), '[]'::jsonb)
  into v_twk from generate_series(1, 30) i;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', 'tiu-' || i, 'category', 'TIU', 'submateri', 'Silogisme',
    'options', jsonb_build_array(
      jsonb_build_object('id', 'a', 'text', 'A'),
      jsonb_build_object('id', 'b', 'text', 'B')),
    'correct_option_id', 'a') order by i), '[]'::jsonb)
  into v_tiu from generate_series(1, 35) i;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', 'tkp-' || i, 'category', 'TKP', 'submateri', 'Pelayanan Publik',
    'options', jsonb_build_array(
      jsonb_build_object('id', 'a', 'text', 'A', 'score', 5),
      jsonb_build_object('id', 'b', 'text', 'B', 'score', 4),
      jsonb_build_object('id', 'c', 'text', 'C', 'score', 3),
      jsonb_build_object('id', 'd', 'text', 'D', 'score', 2),
      jsonb_build_object('id', 'e', 'text', 'E', 'score', 1)),
    'correct_option_id', null) order by i), '[]'::jsonb)
  into v_tkp from generate_series(1, 45) i;

  v_all := v_twk || v_tiu || v_tkp;

  -- Kasus 1: TWK 13 benar (65 = ambang TEPAT -> lulus), 2 salah, 15 kosong.
  select jsonb_object_agg('twk-' || i,
    case when i <= 13 then 'a' when i <= 15 then 'b' end)
  into v_r from generate_series(1, 30) i;
  v_r := public.score_attempt(v_r, v_twk);
  assert (v_r ->> 'totalScore')::int = 65,
    format('Kasus 1: total harus 65, dapat %s', v_r ->> 'totalScore');
  assert (v_r -> 'categories' -> 0 ->> 'passed') = 'true',
    'Kasus 1: TWK 65 harus LULUS (tepat di ambang)';
  assert (v_r -> 'categories' -> 0 ->> 'correct')::int = 13
    and (v_r -> 'categories' -> 0 ->> 'incorrect')::int = 2
    and (v_r -> 'categories' -> 0 ->> 'unanswered')::int = 15,
    'Kasus 1: hitungan benar/salah/kosong TWK salah';
  assert (v_r ->> 'passed') = 'true',
    'Kasus 1: hanya TWK dikerjakan & lolos ambang -> lulus (present-based)';

  -- Kasus 2: semua kosong -> 0 poin, tidak lulus.
  v_r := public.score_attempt('{}'::jsonb, v_all);
  assert (v_r ->> 'totalScore')::int = 0,
    format('Kasus 2: total harus 0, dapat %s', v_r ->> 'totalScore');
  assert (v_r ->> 'passed') = 'false', 'Kasus 2: semua kosong harus tidak lulus';

  -- Kasus 3: TKP skor opsi (a=5 optimal, c=3 kurang optimal, kosong=0).
  select jsonb_object_agg('tkp-' || i,
    case when i = 1 then 'a' when i = 2 then 'c' end)
  into v_r from generate_series(1, 45) i;
  v_r := public.score_attempt(v_r, v_tkp);
  assert (v_r -> 'questions' -> 0 ->> 'score')::int = 5
    and (v_r -> 'questions' -> 0 ->> 'verdict') = 'correct',
    'Kasus 3: TKP opsi skor 5 harus 5 poin + verdict correct';
  assert (v_r -> 'questions' -> 1 ->> 'score')::int = 3
    and (v_r -> 'questions' -> 1 ->> 'verdict') = 'incorrect',
    'Kasus 3: TKP opsi skor 3 harus 3 poin + verdict incorrect';
  assert (v_r -> 'questions' -> 2 ->> 'score')::int = 0
    and (v_r -> 'questions' -> 2 ->> 'verdict') = 'unanswered',
    'Kasus 3: TKP kosong harus 0 + unanswered';

  -- Kasus 4: semua optimal -> 150/175/225, total 550, lulus.
  select jsonb_object_agg('twk-' || i, 'a') into v_r from generate_series(1, 30) i;
  select v_r || jsonb_object_agg('tiu-' || i, 'a') into v_r from generate_series(1, 35) i;
  select v_r || jsonb_object_agg('tkp-' || i, 'a') into v_r from generate_series(1, 45) i;
  v_r := public.score_attempt(v_r, v_all);
  assert (v_r -> 'categories' -> 0 ->> 'score')::int = 150
    and (v_r -> 'categories' -> 1 ->> 'score')::int = 175
    and (v_r -> 'categories' -> 2 ->> 'score')::int = 225,
    'Kasus 4: skor maks kategori harus 150/175/225';
  assert (v_r ->> 'totalScore')::int = 550 and (v_r ->> 'passed') = 'true',
    'Kasus 4: semua optimal -> total 550 + lulus';
end $$;
