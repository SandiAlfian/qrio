-- Migration: 03_questions.sql
-- Create questions table
create table if not exists public.questions (
  id uuid default gen_random_uuid() primary key,
  quiz_id uuid references public.quizzes on delete cascade not null,
  question_text text not null,
  option_a text not null,
  option_b text not null,
  option_c text,
  option_d text,
  correct_answer text not null,
  explanation text,
  order_index integer default 0,
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.questions enable row level security;

-- Policies for questions
create policy "Questions are viewable by everyone" on public.questions for select using (true);
create policy "Creators can add questions" on public.questions for insert with check (auth.role() = 'authenticated');
create policy "Owners can update own questions" on public.questions for update using (
  quiz_id in (select id from public.quizzes where created_by = auth.uid())
);
create policy "Owners can delete own questions" on public.questions for delete using (
  quiz_id in (select id from public.quizzes where created_by = auth.uid())
);
