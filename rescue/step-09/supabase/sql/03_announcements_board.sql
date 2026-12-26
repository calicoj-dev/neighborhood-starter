-- Step 9: only the board posts, edits and deletes announcements. Neighbors read.
-- Paste all of this text in Supabase → SQL Editor → Run.
-- Changes the rules that exist. It deletes no announcement.

alter policy "create announcements" on public.announcements with check ((select public.is_board()));
alter policy "edit announcements" on public.announcements using ((select public.is_board())) with check ((select public.is_board()));
alter policy "delete announcements" on public.announcements using ((select public.is_board()));
