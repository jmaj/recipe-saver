-- Story 11: delete my account.
-- Lets a signed-in user delete their own account. Their recipes go with it,
-- because recipes.user_id already deletes them along with the user
-- (on delete cascade, 0001_recipes.sql). Adds a function only.

-- Runs with the owner's rights so it can remove the account. It only ever
-- deletes the account of whoever is calling it: auth.uid() comes from their
-- verified session, not from anything they send.
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = me;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
