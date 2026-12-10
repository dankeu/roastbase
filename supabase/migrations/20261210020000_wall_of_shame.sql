-- Wall of Shame: anyone holding a roast's id (the person who got roasted) can post it publicly.
-- One-way: there is no unpublish from the client.
create or replace function public.publish_roast(roast_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  update public.roasts set is_public = true where id = roast_id and score is not null
  returning true;
$$;

revoke all on function public.publish_roast(uuid) from public;
grant execute on function public.publish_roast(uuid) to anon, authenticated;

-- Realtime UPDATE payloads include the full new row.
alter table public.roasts replica identity full;
