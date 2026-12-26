import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/submit-button";
import { ConnectSupabaseNotice, CreateTableNotice } from "@/components/steps";
import { supabaseConnected } from "@/lib/config";
import { tableMissing } from "@/lib/errors";
import { todayHere, showDate } from "@/lib/dates";
import { currentProfile } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { deleteDocument, uploadDocument } from "./actions";

export default async function Documents({ searchParams }: { searchParams: Promise<{ error?: string; posted?: string; deleted?: string }> }) {
  if (!supabaseConnected()) return <ConnectSupabaseNotice />;
  const profile = await currentProfile();
  if (!profile) redirect("/sign-in");
  const supabase = await createClient();
  const { data: rows, error: listError } = await supabase
    .from("documents")
    .select("id, title, date, file")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  if (tableMissing(listError)) return <CreateTableNotice table="documents" file="05_documents.sql" />;
  const { error, posted, deleted } = await searchParams;
  const isBoard = profile.role === "board";
  // A link that lasts 10 minutes to open each PDF.
  const documents = await Promise.all(
    (rows ?? []).map(async (d) => {
      const { data } = await supabase.storage.from("documents").createSignedUrl(d.file, 600);
      return { ...d, link: data?.signedUrl ?? null };
    }),
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Documents</h1>
      {error && <p className="error">{error}</p>}
      {listError && <p className="error">{listError.message}</p>}
      {posted && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Document uploaded.</p>}
      {deleted && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Document deleted.</p>}

      {isBoard && (
        <form action={uploadDocument} className="card space-y-4">
          <h2 className="text-lg font-semibold">Upload minutes</h2>
          <div>
            <label className="label" htmlFor="title">Title</label>
            <input className="field" id="title" name="title" required />
          </div>
          <div>
            <label className="label" htmlFor="date">Date</label>
            <input className="field" id="date" name="date" type="date" defaultValue={todayHere()} required />
          </div>
          <div>
            <label className="label" htmlFor="file">PDF file</label>
            <input className="field" id="file" name="file" type="file" accept="application/pdf" required />
            <p className="mt-1 text-base text-stone-600">PDF only, 4 MB at most.</p>
          </div>
          <SubmitButton sending="Uploading…">Upload</SubmitButton>
        </form>
      )}

      {rows && rows.length === 0 && <p className="card text-stone-700">No documents yet. When the board uploads minutes, you will see them here.</p>}
      {documents.map((d) => (
        <article key={d.id} className="card space-y-2">
          <p className="text-base text-stone-600">{showDate(d.date)}</p>
          <h2 className="text-xl font-semibold">{d.title}</h2>
          <div className="flex flex-wrap gap-3">
            {d.link ? (
              <a href={d.link} target="_blank" rel="noreferrer" className="button">Open PDF</a>
            ) : (
              <p className="error">This PDF could not be opened.</p>
            )}
            {isBoard && (
              <form action={deleteDocument}>
                <input type="hidden" name="id" value={d.id} />
                <input type="hidden" name="file" value={d.file} />
                <SubmitButton className="button-light" sending="Deleting…">Delete</SubmitButton>
              </form>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
