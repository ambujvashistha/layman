create table if not exists public.saved_articles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  article_id text not null,
  title text not null,
  image text,
  source_url text,
  summary_parts jsonb not null default '[]'::jsonb,
  suggestions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, article_id)
);

alter table public.saved_articles enable row level security;

create policy if not exists "Users can read own saved articles"
on public.saved_articles
for select
using (auth.uid() = user_id);

create policy if not exists "Users can insert own saved articles"
on public.saved_articles
for insert
with check (auth.uid() = user_id);

create policy if not exists "Users can update own saved articles"
on public.saved_articles
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy if not exists "Users can delete own saved articles"
on public.saved_articles
for delete
using (auth.uid() = user_id);
