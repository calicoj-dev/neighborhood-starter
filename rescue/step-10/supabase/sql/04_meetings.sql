-- Step 10: create the meetings table.
-- Paste all of this text in Supabase → SQL Editor → Run.
-- Run it only once. If it says "already exists", the table is already there: carry on.

create table public.meetings (
  id         uuid primary key default gen_random_uuid(),
  author_id   uuid default auth.uid() references auth.users (id) on delete set null,
  title     text not null,
  date      date not null,
  time       time not null,
  place      text not null,
  topics      text not null default '',
  created_at  timestamptz not null default now()
);

revoke all on public.meetings from anon, authenticated;
grant select, insert, update, delete on public.meetings to authenticated;

-- Rules: everyone with an account reads; only the board posts, edits and deletes.
alter table public.meetings enable row level security;

create policy "read meetings" on public.meetings for select to authenticated using (true);
create policy "create meetings" on public.meetings for insert to authenticated with check ((select public.is_board()));
create policy "edit meetings" on public.meetings for update to authenticated using ((select public.is_board())) with check ((select public.is_board()));
create policy "delete meetings" on public.meetings for delete to authenticated using ((select public.is_board()));
