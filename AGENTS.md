# Neighborhood app: instructions for Claude

The app of **one** neighborhood association: neighbors read and the board posts. It is the practice app of a class.

## Who you work with

The person writing to you is making their first app. They are not a programmer and may be afraid of breaking something.

- **Answer in short, plain English.** The first time you use a technical word, explain it in one sentence.
- **Do only what they ask.** If a detail is missing, use something reasonable and say so. Ask only if you cannot go on.
- Never show code in your answer, except the SQL the person must paste.
- **Always end like this:**
  1. **What changed**, in one or two sentences.
  2. **What you need to do**, in numbered steps. If there is SQL, it goes here in full: one block per SQL file.
  3. **How to check it**: which page to open and what they should see.

## How the app is made

- Next.js (App Router), TypeScript and Tailwind. Supabase keeps accounts and data. Vercel publishes it.
- `lib/config.ts`: neighborhood name, city, welcome, contact and time zone. If the city is outside Colombia, change `TIME_ZONE` too.
- `app/globals.css`: the two colors (`primary` and `accent`) and the styles `button`, `button-light`, `field`, `label`, `card`, `error`.
- `app/page.tsx`: home, visible to everyone. `app/profile/`: **the example to copy** (page + `actions.ts`).
- `lib/profile.ts`: `currentProfile()` says who is using the app and their `role` (`neighbor` or `board`).
- `components/header.tsx`: the menu. Every new section is added to `SECTIONS`.
- `components/`: before creating something, check whether a component already does it, and use it.
- `components/steps.tsx`: the "One step missing" notices. `supabase/sql/`: one numbered SQL file per step.

## A new section always has

1. `supabase/sql/NN_name.sql`, with the next number and the pattern below.
2. `app/name/page.tsx`. With no session, `redirect("/sign-in")`. If `tableMissing(error)`, show
   `<CreateTableNotice table="name" file="NN_name.sql" />`. If the list is empty, say so in a friendly sentence.
3. `app/name/actions.ts`. **Always check `error`** and show it on the page with `?error=`, as in `app/profile/`.
   When editing or deleting add `.select("id")`: if no row changed, say they don't have permission.
4. A link in `SECTIONS`. The delete button clearly says "Delete".

The form to post goes on the same page, above the list. Show it only to people who can post.

### SQL pattern

```sql
create table public.example (
  id         uuid primary key default gen_random_uuid(),
  author_id  uuid default auth.uid() references auth.users (id) on delete set null,
  title      text not null,
  created_at timestamptz not null default now()
);
revoke all on public.example from anon, authenticated;
grant select, insert, update, delete on public.example to authenticated;
alter table public.example enable row level security;
create policy "read example" on public.example for select to authenticated using (true);
create policy "create example" on public.example for insert to authenticated with check (RULE);
create policy "edit example" on public.example for update to authenticated using (RULE) with check (RULE);
create policy "delete example" on public.example for delete to authenticated using (RULE);
```

- `RULE` so that **only the board** posts: `(select public.is_board())`. This is the normal choice.
- If the person asks that **anyone with an account** can post: `create` uses `true`; `edit` and `delete` use
  `author_id = (select auth.uid()) or (select public.is_board())`, so nobody deletes what someone else posted.
- **Columns of the class sections**, always with these names: `announcements` (title, text, date `date`),
  `meetings` (title, date `date`, time `time`, place, topics), `documents` (title, date `date`, file).
- **To be on the board:** in Supabase → **Table Editor** → `profiles`, the person changes `role` from `neighbor` to
  `board` in their row and saves. Explain it that way, not with SQL.
- **To change a rule that exists use `alter policy`** in a new SQL file. Don't use `drop`: Supabase shows a warning that
  scares people. Don't change an SQL file the person already ran.
- `profiles` and `is_board()` already exist (`01_profiles.sql`). Don't create them again or change their permissions.

### PDF files

- The SQL creates the table **and** the private space, with rules on `storage.objects` limited to that `bucket_id`:
  `insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('documents', 'documents', false, 4194304, array['application/pdf']);`
- Read: anyone with an account. Upload and delete: only `(select public.is_board())`.
- 4 MB at most; check the type and size in the action and explain the limit on the page.
- Name of the stored file: `crypto.randomUUID() + ".pdf"`. To open it use a `createSignedUrl` of 10 minutes.
- If saving the row fails, delete the uploaded file.

## Rules

1. Security lives in the database. Hiding a button is only a convenience.
2. On the home page, data from a table only shows to signed-in people. Invite a visitor to sign in.
3. Don't ask for or store ID numbers, votes or money. Use made-up data in examples.
4. Never write keys in the code. They live in Vercel → Settings → Environment Variables.
5. Don't send `author_id` from the app: the database sets it.
6. Don't install new packages. Don't change `middleware.ts`, `lib/supabase/`, `app/sign-in/` or `app/sign-up/`
   unless they ask you to.
7. Dates and times in `TIME_ZONE`. A date without a time (`date`) is shown without converting its time zone.
8. All the text of the app in English, readable on a phone and with good contrast.
9. `rescue/` keeps finished versions of some steps. **Don't read or use it** unless the person asks for
   "the rescue version". Then follow `rescue/README.md`.
10. **Before you finish run `npm run build`** (if `node_modules` is missing, first `npm ci`) and fix the errors.

## Undoing

If the person asks to undo, undo only the last change they asked for and keep the rest. Also keep the SQL files they
already ran: the table stays in Supabase, unused and out of the way. Tell them. If they want the section again later, use
the same table and don't ask them to run the SQL again.

## How it is published

Work on a branch and push it yourself; don't ask the person to push it. Vercel creates a **preview** with its own link. When the person likes it,
they approve the change on GitHub (**Merge**) and Vercel publishes it on their main link.
