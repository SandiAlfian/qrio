# Separate Supabase Database Migrations for Qrio Quiz App

## Migration 1: Profiles Table

```sql
-- Migration 1: Create profiles table
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now()
);

-- Create trigger function for updated_at
create or replace function handle_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language 'plpgsql' security definer;

-- Create trigger
create trigger handle_profiles_updated_at
  before update on public.profiles
  for each row
  execute function handle_updated_at();
```

## Migration 2: Quizzes Table

```sql
-- Migration 2: Create quizzes table
create table if not exists public.quizzes (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  cover_image text,
  created_by uuid references auth.users on delete cascade,
  play_count integer default 0,
  correct_count integer default 0,
  average_score decimal(10,2) default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now()
);

-- Create trigger function for updated_at
create or replace function handle_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language 'plpgsql' security definer;

-- Create trigger
create trigger handle_quizzes_updated_at
  before update on public.quizzes
  for each row
  execute function handle_updated_at();
```

## Migration 3: Questions Table

```sql
-- Migration 3: Create questions table
create table if not exists public.questions (
  id uuid default uuid_generate_v4() primary key,
  quiz_id uuid references public.quizzes on delete cascade not null,
  question_text text not null,
  option_a text not null,
  option_b text not null,
  option_c text,
  option_d text,
  correct_answer text not null,
  explanation text,
  order_index integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()
));
```

## Migration 4: User Progress Table

```sql
-- Migration 4: Create user_progress table
create table if not exists public.user_progress (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  quiz_id uuid references public.quizzes on delete cascade not null,
  score integer default 0,
  total_questions integer default 0,
  completed_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now(),
  unique(user_id, quiz_id)
);

-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.quizzes enable row level security;
alter table public.questions enable row level security;
alter table public.user_progress enable row level security;

-- Profiles policies
create policy "Public profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Quizzes policies
create policy "Quizzes are viewable by everyone" on public.quizzes for select using (true);
create policy "Users can create quizzes" on public.quizzes for insert with check (auth.role() = 'authenticated');
create policy "Owners can update own quiz" on public.quizzes for update using (auth.uid() = created_by);
create policy "Owners can delete own quiz" on public.quizzes for delete using (auth.uid() = created_by);

-- Questions policies
create policy "Questions are viewable by everyone" on public.questions for select using (true);
create policy "Creators can add questions" on public.questions for insert with check (auth.role() = 'authenticated');
create policy "Owners can update own questions" on public.questions for update using (quiz_id in (select id from public.quizzes where created_by = auth.uid()));
create policy "Owners can delete own questions" on public.questions for delete using (quiz_id in (select id from public.quizzes where created_by = auth.uid()));

-- User progress policies
create policy "Users can view own progress" on public.user_progress for select using (auth.uid() = user_id);
create policy "Users can insert own progress" on public.user_progress for insert with check (auth.uid() = user_id);
create policy "Users can update own progress" on public.user_progress for update using (auth.uid() = user_id);