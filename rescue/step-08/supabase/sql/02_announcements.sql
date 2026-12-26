-- Step 8: create the announcements table.
-- Paste all of this text in Supabase → SQL Editor → Run.
-- Run it only once. If it says "already exists", the table is already there: carry on.

create table public.announcements (
  id         uuid primary key default gen_random_uuid(),
  author_id   uuid default auth.uid() references auth.users (id) on delete set null,
  title     text not null,
  text      text not null,
  date      date not null,
  created_at  timestamptz not null default now()
);

revoke all on public.announcements from anon, authenticated;
grant select, insert, update, delete on public.announcements to authenticated;

-- Rules: everyone with an account reads and posts. Each person edits and deletes their own.
alter table public.announcements enable row level security;

create policy "read announcements" on public.announcements for select to authenticated using (true);
create policy "create announcements" on public.announcements for insert to authenticated with check (true);
create policy "edit announcements" on public.announcements for update to authenticated using (author_id = (select auth.uid()) or (select public.is_board())) with check (author_id = (select auth.uid()) or (select public.is_board()));
create policy "delete announcements" on public.announcements for delete to authenticated using (author_id = (select auth.uid()) or (select public.is_board()));
