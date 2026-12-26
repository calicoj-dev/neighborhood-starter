-- Step 12: create the documents table and the private space for the PDFs.
-- Paste all of this text in Supabase → SQL Editor → Run.
-- Run it only once. If it says "already exists", it is already there: carry on.

create table public.documents (
  id         uuid primary key default gen_random_uuid(),
  author_id   uuid default auth.uid() references auth.users (id) on delete set null,
  title     text not null,
  date      date not null,
  file    text not null,
  created_at  timestamptz not null default now()
);

revoke all on public.documents from anon, authenticated;
grant select, insert, update, delete on public.documents to authenticated;

-- Rules: everyone with an account reads; only the board posts, edits and deletes.
alter table public.documents enable row level security;

create policy "read documents" on public.documents for select to authenticated using (true);
create policy "create documents" on public.documents for insert to authenticated with check ((select public.is_board()));
create policy "edit documents" on public.documents for update to authenticated using ((select public.is_board())) with check ((select public.is_board()));
create policy "delete documents" on public.documents for delete to authenticated using ((select public.is_board()));

-- Private space for the PDFs: 4 MB at most, PDF only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 4194304, array['application/pdf']);

-- Rules for the space: everyone with an account reads; only the board uploads and deletes.
create policy "read document pdfs" on storage.objects for select to authenticated
  using (bucket_id = 'documents');
create policy "upload document pdfs" on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and (select public.is_board()));
create policy "delete document pdfs" on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and (select public.is_board()));
