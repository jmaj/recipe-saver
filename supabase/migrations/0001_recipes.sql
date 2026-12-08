-- Recipe cards. One row per saved recipe, private to the user who saved it.
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  source_url text not null,
  title text,
  photo_url text,
  -- [{ "section": string | null, "items": [string] }]
  ingredients jsonb not null default '[]'::jsonb,
  -- [{ "section": string | null, "items": [string] }]
  steps jsonb not null default '[]'::jsonb,
  category text not null default 'Other'
    check (category in ('Breakfast','Lunch','Dinner','Dessert','Snack','Side','Drink','Other')),
  tags text[] not null default '{}',
  note text,
  incomplete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index recipes_user_created_idx on public.recipes (user_id, created_at desc);
create index recipes_tags_idx on public.recipes using gin (tags);

-- Row level security: each user sees and changes only their own recipes.
alter table public.recipes enable row level security;

create policy "Read own recipes" on public.recipes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own recipes" on public.recipes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Change own recipes" on public.recipes
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Delete own recipes" on public.recipes
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Keep updated_at current.
create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger recipes_set_updated_at
  before update on public.recipes
  for each row execute function public.set_updated_at();
