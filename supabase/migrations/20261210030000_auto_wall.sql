-- Every roast goes on the Wall of Shame automatically.
alter table public.roasts alter column is_public set default true;
update public.roasts set is_public = true where is_public = false and score is not null;
