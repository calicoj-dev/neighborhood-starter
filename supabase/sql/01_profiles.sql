-- Step 7: create the profiles table.
-- Paste all of this text in Supabase → SQL Editor → Run.
-- Run it only once. If it says "already exists", the table is already there: carry on.

create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  name     text not null default '',
  role        text not null default 'neighbor' check (role in ('neighbor', 'board')),
  created_at  timestamptz not null default now()
);

-- Permissions: signed-in people can read, and change ONLY the name. Nobody changes their own role.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name) on public.profiles to authenticated;

-- Is the person using the app on the board?
create function public.is_board() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'board');
$$;

-- Rules: each neighbor sees and changes their own profile. The board sees them all.
alter table public.profiles enable row level security;

create policy "read profiles" on public.profiles
  for select using (id = (select auth.uid()) or (select public.is_board()));

create policy "edit my profile" on public.profiles
  for update using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Every new account gets its profile automatically.
create function public.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(coalesce(new.email, ''), '@', 1)));
  return new;
end;
$$;

create trigger on_account_created after insert on auth.users
  for each row execute function public.create_profile();

-- Profiles for the accounts that already existed.
insert into public.profiles (id, name)
select id, coalesce(nullif(raw_user_meta_data ->> 'name', ''), split_part(coalesce(email, ''), '@', 1)) from auth.users;
