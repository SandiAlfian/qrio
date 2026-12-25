-- Migration: 02_quizzes.sql
-- Create quizzes table
create table if not exists public.quizzes (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  cover_image text,
  created_by uuid references auth.users on delete cascade,
  play_count integer default 0,
  correct_count integer default 0,
  average_score decimal(10,2) default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.quizzes enable row level security;

-- Policies for quizzes
create policy "Quizzes are viewable by everyone" on public.quizzes for select using (true);
create policy "Users can create quizzes" on public.quizzes for insert with check (auth.role() = 'authenticated');
create policy "Owners can update own quiz" on public.quizzes for update using (auth.uid() = created_by);
create policy "Owners can delete own quiz" on public.quizzes for delete using (auth.uid() = created_by);
