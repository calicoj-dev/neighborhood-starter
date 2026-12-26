import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/submit-button";
import { ConnectSupabaseNotice, CreateTableNotice } from "@/components/steps";
import { supabaseConnected, TIME_ZONE } from "@/lib/config";
import { tableMissing } from "@/lib/errors";
import { currentProfile } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { deleteAnnouncement, postAnnouncement } from "./actions";

// A date without a time is shown as it is, with no time zone conversion.
function showDate(f: string) {
  const [a, m, d] = f.split("-").map(Number);
  return new Date(Date.UTC(a ?? 1970, (m ?? 1) - 1, d ?? 1)).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
}

export default async function Announcements({ searchParams }: { searchParams: Promise<{ error?: string; posted?: string; deleted?: string }> }) {
  if (!supabaseConnected()) return <ConnectSupabaseNotice />;
  const profile = await currentProfile();
  if (!profile) redirect("/sign-in");
  const supabase = await createClient();
  const { data: rows, error: listError } = await supabase
    .from("announcements")
    .select("id, title, text, date")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  if (tableMissing(listError)) return <CreateTableNotice table="announcements" file="02_announcements.sql" />;
  const { error, posted, deleted } = await searchParams;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
  const isBoard = profile.role === "board";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Announcements</h1>
      {error && <p className="error">{error}</p>}
      {listError && <p className="error">{listError.message}</p>}
      {posted && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Announcement posted.</p>}
      {deleted && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Announcement deleted.</p>}

      {isBoard && (
        <form action={postAnnouncement} className="card space-y-4">
          <h2 className="text-lg font-semibold">Post an announcement</h2>
          <div>
            <label className="label" htmlFor="title">Title</label>
            <input className="field" id="title" name="title" required />
          </div>
          <div>
            <label className="label" htmlFor="text">Text</label>
            <textarea className="field" id="text" name="text" rows={5} required />
          </div>
          <div>
            <label className="label" htmlFor="date">Date</label>
            <input className="field" id="date" name="date" type="date" defaultValue={today} required />
          </div>
          <SubmitButton sending="Posting…">Post</SubmitButton>
        </form>
      )}

      {rows && rows.length === 0 && <p className="card text-stone-700">No announcements yet. When the board posts one, you will see it here.</p>}
      {rows?.map((c) => (
        <article key={c.id} className="card space-y-2">
          <p className="text-base text-stone-600">{showDate(c.date)}</p>
          <h2 className="text-xl font-semibold">{c.title}</h2>
          <p className="whitespace-pre-line text-stone-800">{c.text}</p>
          {isBoard && (
            <form action={deleteAnnouncement}>
              <input type="hidden" name="id" value={c.id} />
              <SubmitButton className="button-light" sending="Deleting…">Delete</SubmitButton>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}
