-- Migration: 04_user_progress.sql
-- Create user_progress table
create table if not exists public.user_progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  quiz_id uuid references public.quizzes on delete cascade not null,
  score integer default 0,
  total_questions integer default 0,
  completed_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  unique(user_id, quiz_id)
);

-- Enable RLS
alter table public.user_progress enable row level security;

-- Policies for user_progress
create policy "Users can view own progress" on public.user_progress for select using (auth.uid() = user_id);
create policy "Users can insert own progress" on public.user_progress for insert with check (auth.uid() = user_id);
create policy "Users can update own progress" on public.user_progress for update using (auth.uid() = user_id);