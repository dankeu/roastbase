-- Every URL a user submits is scanned and saved here, before (and regardless of) AI grading.
create table if not exists public.page_scans (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  final_url text,
  lang text not null default 'en' check (lang in ('en', 'ko')),
  description text,
  ok boolean not null default true,
  error text,
  http_status int,
  load_ms int,
  bytes int,
  title text,
  meta_description text,
  og_title text,
  og_image boolean,
  favicon boolean,
  viewport boolean,
  html_lang text,
  h1 text[],
  h2 text[],
  ctas text[],
  cta_count int,
  forms jsonb,
  form_fields int,
  social_proof text[],
  pricing_mentioned boolean,
  nav_links int,
  images int,
  images_missing_alt int,
  word_count int,
  thin_content boolean,
  used_renderer boolean,
  page_text text,
  created_at timestamptz not null default now()
);

create index if not exists page_scans_url_created_idx on public.page_scans (url, created_at desc);

-- Private: only the edge function (service role) reads and writes scans.
alter table public.page_scans enable row level security;

alter table public.roasts add column if not exists scan_id uuid references public.page_scans (id) on delete set null;
