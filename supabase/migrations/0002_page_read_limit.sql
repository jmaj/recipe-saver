-- Story 12: fair use on reading recipe pages.
-- Counts page reads per visitor so one visitor can read at most 30 an hour. A visitor is a salted hash of their IP address, made by the app;
-- the address itself is never stored. Rows older than an hour are deleted.
-- Adds a table and a function only; changes nothing that exists.

create table public.page_reads (
  visitor text not null,
  read_at timestamptz not null default now()
);

create index page_reads_visitor_time_idx on public.page_reads (visitor, read_at);

-- No policies: nobody can read or change the table directly.
-- Only the function below touches it.
alter table public.page_reads enable row level security;

-- Records a read and says whether it's allowed. Runs with the owner's rights
-- so it can use the locked table; it only ever counts, adds one row, and
-- clears rows older than an hour.
create function public.allow_page_read(visitor_id text)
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

  delete from public.page_reads where read_at < now() - interval '1 hour';

  select count(*) into recent
  from public.page_reads
  where visitor = visitor_id and read_at >= now() - interval '1 hour';

  if recent >= max_per_hour then
    return false;
  end if;

  insert into public.page_reads (visitor) values (visitor_id);
  return true;
end;
$$;

revoke all on function public.allow_page_read(text) from public;
grant execute on function public.allow_page_read(text) to anon, authenticated;
