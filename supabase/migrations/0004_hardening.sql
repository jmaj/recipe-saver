-- Limits enforced in the database, not only the app. A signed-in user can
-- write to their own rows through Supabase's public API without going
-- through the app, so these keep one account from filling the free database.
-- "not valid" leaves rows that already exist alone; new writes are checked.
alter table public.recipes
  add constraint recipes_source_url_check check (source_url ~ '^https?://' and length(source_url) <= 2000) not valid,
  add constraint recipes_photo_url_check check (photo_url ~ '^https?://' and length(photo_url) <= 2000) not valid,
  add constraint recipes_title_check check (length(title) <= 200) not valid,
  add constraint recipes_note_check check (length(note) <= 2000) not valid,
  add constraint recipes_tags_check check (cardinality(tags) <= 8) not valid,
  add constraint recipes_lists_check check (pg_column_size(ingredients) <= 131072 and pg_column_size(steps) <= 131072) not valid;

-- At most 500 recipes per account. The lock makes count-then-insert safe
-- against parallel requests from the same user.
create function public.limit_recipes_per_user() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  if (select count(*) from public.recipes where user_id = new.user_id) >= 500 then
    raise exception 'Recipe limit reached';
  end if;
  return new;
end;
$$;

create trigger recipes_limit_per_user
  before insert on public.recipes
  for each row execute function public.limit_recipes_per_user();

-- Which guest recipe a row came from, so retrying a move skips recipes that
-- already arrived instead of saving them twice.
alter table public.recipes
  add column guest_id text check (length(guest_id) <= 100),
  add constraint recipes_user_guest_unique unique (user_id, guest_id);

-- Page-read limit: the hourly clean-up filters on read_at alone, and
-- parallel reads from one visitor must not both slip under the limit.
create index page_reads_time_idx on public.page_reads (read_at);

create or replace function public.allow_page_read(visitor_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- Fixed here, not passed in, so calling this directly can't raise it.
  max_per_hour constant integer := 30;
  recent integer;
begin
  if visitor_id is null or visitor_id !~ '^[0-9a-f]{64}$' then
    return false;
  end if;

  perform pg_advisory_xact_lock(hashtext(visitor_id));
  delete from public.page_reads where read_at < now() - interval '1 hour';

  select count(*) into recent from public.page_reads where visitor = visitor_id;
  if recent >= max_per_hour then
    return false;
  end if;

  insert into public.page_reads (visitor) values (visitor_id);
  return true;
end;
$$;
