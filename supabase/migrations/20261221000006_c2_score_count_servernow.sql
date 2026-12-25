-- C2b: penyempurnaan hasil skoring + waktu server.
--   * score_attempt v2: tiap kategori membawa `count` (jumlah soal pada
--     percobaan ini) agar halaman bisa tahu kategori mana yang benar-benar
--     dikerjakan (riwayat/grafik: kategori tanpa soal = null, bukan 0%).
--   * get_server_now(): sumber waktu server untuk menghitung sisa waktu ujian
--     di browser tanpa bergantung pada jam lokal (timer tervalidasi server).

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
        'unanswered', coalesce(f.unanswered_n, 0),
        'count', coalesce(f.n, 0)
      ) as cat_row
    from (values ('TWK', 1, 150, 65), ('TIU', 2, 175, 80), ('TKP', 3, 225, 166))
      as s(category, ord, max_score, threshold)
    left join (
      select
        category,
        sum(score) as score_sum,
        count(*) as n,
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
    -- Lulus = SEMUA kategori yang benar-benar ada soalnya lolos ambang.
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

-- Waktu server (ms-presisi) untuk offset timer di browser.
create or replace function public.get_server_now()
returns timestamptz
language sql
security definer
set search_path = public
as $$
  select now();
$$;

revoke execute on function public.get_server_now() from public;
grant execute on function public.get_server_now() to anon, authenticated;

-- Assert ulang skoring v2 (termasuk count) — dijalankan saat pemasangan.
do $$
declare
  v_twk jsonb;
  v_tiu jsonb;
  v_tkp jsonb;
  v_all jsonb;
  v_r jsonb;
begin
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
  assert (v_r -> 'categories' -> 0 ->> 'count')::int = 30,
    'Kasus 1: count TWK harus 30';
  assert (v_r -> 'categories' -> 1 ->> 'count')::int = 0
    and (v_r -> 'categories' -> 2 ->> 'count')::int = 0,
    'Kasus 1: TIU/TKP tanpa soal -> count 0';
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
