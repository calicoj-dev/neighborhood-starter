# Neighborhood app

Your neighborhood association's page, made by you with help from Claude.

Practice app of the Certidemy class. It does not replace an association's official books or records.
Use only made-up names, details and documents.

## How to start

To keep this page, open each link in another tab: **Ctrl + click** (on a Mac, **Cmd + click**).

1. **Create your copy:** [click here to create your repository](https://github.com/new?template_owner=calicoj-dev&template_name=neighborhood-starter) and call it `neighborhood-` plus your neighborhood's name.
2. **Publish it:** in [Vercel](https://vercel.com/new), import your copy and press **Deploy**.
3. **Open your link.** The app tells you which step is next.
4. **Later, connect the database:** create a project in [Supabase](https://supabase.com/dashboard) and paste its two values into Vercel. The app shows you where.

## Where things are

| I want to change | It is in |
| --- | --- |
| The neighborhood's name and contact | `lib/config.ts` |
| The colors | `app/globals.css` |
| The home page | `app/page.tsx` |
| The database tables | `supabase/sql/` |

You don't have to edit these files: ask Claude for the change. The rules it follows are in [`AGENTS.md`](AGENTS.md).

How is your app doing? Open `/api/status` at the end of your link.
