import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/submit-button";
import { ConnectSupabaseNotice, CreateTableNotice } from "@/components/steps";
import { supabaseConnected } from "@/lib/config";
import { tableMissing } from "@/lib/errors";
import { todayHere, showDate, showTime } from "@/lib/dates";
import { currentProfile } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { deleteMeeting, postMeeting } from "./actions";

type Meeting = { id: string; title: string; date: string; time: string; place: string; topics: string };

function MeetingCard({ r, canDelete }: { r: Meeting; canDelete: boolean }) {
  return (
    <article className="card space-y-2">
      <h2 className="text-xl font-semibold">{r.title}</h2>
      <p className="text-stone-800">{showDate(r.date)}, {showTime(r.time)}</p>
      <p className="text-stone-800">Place: {r.place}</p>
      {r.topics && <p className="whitespace-pre-line text-stone-700">{r.topics}</p>}
      {canDelete && (
        <form action={deleteMeeting}>
          <input type="hidden" name="id" value={r.id} />
          <SubmitButton className="button-light" sending="Deleting…">Delete</SubmitButton>
        </form>
      )}
    </article>
  );
}

export default async function Meetings({ searchParams }: { searchParams: Promise<{ error?: string; posted?: string; deleted?: string }> }) {
  if (!supabaseConnected()) return <ConnectSupabaseNotice />;
  const profile = await currentProfile();
  if (!profile) redirect("/sign-in");
  const supabase = await createClient();
  const { data, error: listError } = await supabase
    .from("meetings")
    .select("id, title, date, time, place, topics")
    .order("date", { ascending: true })
    .order("time", { ascending: true });
  if (tableMissing(listError)) return <CreateTableNotice table="meetings" file="04_meetings.sql" />;
  const { error, posted, deleted } = await searchParams;
  const today = todayHere();
  const isBoard = profile.role === "board";
  const all: Meeting[] = data ?? [];
  const upcoming = all.filter((r) => r.date >= today);
  const past = all.filter((r) => r.date < today).reverse();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Meetings</h1>
      {error && <p className="error">{error}</p>}
      {listError && <p className="error">{listError.message}</p>}
      {posted && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Meeting posted.</p>}
      {deleted && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Meeting deleted.</p>}

      {isBoard && (
        <form action={postMeeting} className="card space-y-4">
          <h2 className="text-lg font-semibold">Post a meeting</h2>
          <div>
            <label className="label" htmlFor="title">Title</label>
            <input className="field" id="title" name="title" required />
          </div>
          <div>
            <label className="label" htmlFor="date">Date</label>
            <input className="field" id="date" name="date" type="date" defaultValue={today} required />
          </div>
          <div>
            <label className="label" htmlFor="time">Time</label>
            <input className="field" id="time" name="time" type="time" defaultValue="18:00" required />
          </div>
          <div>
            <label className="label" htmlFor="place">Place</label>
            <input className="field" id="place" name="place" required />
          </div>
          <div>
            <label className="label" htmlFor="topics">Topics</label>
            <textarea className="field" id="topics" name="topics" rows={4} />
          </div>
          <SubmitButton sending="Posting…">Post</SubmitButton>
        </form>
      )}

      <h2 className="text-xl font-semibold">Upcoming meetings</h2>
      {upcoming.length === 0 && <p className="card text-stone-700">No upcoming meetings. When the board posts one, you will see it here.</p>}
      {upcoming.map((r) => <MeetingCard key={r.id} r={r} canDelete={isBoard} />)}

      {isBoard && past.length > 0 && (
        <>
          <h2 className="text-xl font-semibold">Past meetings</h2>
          {past.map((r) => <MeetingCard key={r.id} r={r} canDelete />)}
        </>
      )}
    </div>
  );
}
