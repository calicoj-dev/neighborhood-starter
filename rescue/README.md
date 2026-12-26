# Rescue versions

For anyone who falls behind in class. They are not part of the app. The person writes:
"I fell behind. Use the rescue version up to step 9."

| Folder | The app ends up with |
| --- | --- |
| `step-05` | Large text and the next meeting at the top |
| `step-08` | Announcements: anyone with an account posts |
| `step-08b` | Two clicks no longer post twice |
| `step-09` | Only the board posts |
| `step-10` | Meetings, with the next one on the home page |
| `step-12` | Documents in PDF |

## Instructions for Claude

1. Each folder has **only the files that change** from the one before. Apply the missing ones in order, up to the one the
   person asked for.
2. **Keep what they already did:** `lib/config.ts`, the two colors in `app/globals.css`, the welcome and any section of
   their own. Merge the changes; don't blindly copy over `app/globals.css`, `app/page.tsx` or `components/header.tsx`.
3. If there is already an SQL file for one of those tables, they may have run it: don't replace it. Adapt the pages to that
   file's columns and number the new ones from the next number.
4. When you answer, give the missing SQL in order, **one block per file**, and ask them to run the blocks one by one. Never
   join them: if one part already existed, Supabase cancels the whole block and nothing is created.
5. Run `npm run build` before you finish.
