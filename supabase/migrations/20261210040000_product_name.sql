-- Product name shown on the Wall of Shame and result page instead of the URL.
alter table public.roasts add column if not exists product_name text;
