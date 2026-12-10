create table if not exists public.roasts (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  final_url text,
  description text,
  lang text not null default 'en' check (lang in ('en', 'ko')),
  score int check (score between 0 and 100),
  tier text,
  roast text,
  categories jsonb,
  top_fix text,
  quick_wins jsonb,
  signals jsonb,
  user_id uuid references auth.users (id) on delete set null,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists roasts_url_lang_created_idx on public.roasts (url, lang, created_at desc);
create index if not exists roasts_public_created_idx on public.roasts (created_at desc) where is_public;

alter table public.roasts enable row level security;

-- MVP: anyone with the id can read a roast. Tighten to owner-only when the signup gate ships.
create policy "roasts are readable" on public.roasts
  for select to anon, authenticated using (true);

-- No insert/update policies: writes go through the `roast` edge function (service role).

alter publication supabase_realtime add table public.roasts;
