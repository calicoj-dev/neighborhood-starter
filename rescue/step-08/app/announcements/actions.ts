"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function postAnnouncement(form: FormData) {
  const title = String(form.get("title") ?? "").trim();
  const text = String(form.get("text") ?? "").trim();
  const date = String(form.get("date") ?? "");
  const fail = (m: string) => redirect(`/announcements?error=${encodeURIComponent(m)}`);
  if (!title || !text) fail("Write the title and the text.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("Choose the date.");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/sign-in");
  const { error } = await supabase.from("announcements").insert({ title, text, date });
  if (error) fail(error.message);
  revalidatePath("/announcements");
  redirect("/announcements?posted=1");
}

export async function deleteAnnouncement(form: FormData) {
  const id = String(form.get("id") ?? "");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/sign-in");
  const { data: deletedRows, error } = await supabase.from("announcements").delete().eq("id", id).select("id");
  if (error) redirect(`/announcements?error=${encodeURIComponent(error.message)}`);
  if (deletedRows.length === 0) redirect(`/announcements?error=${encodeURIComponent("You don't have permission to delete this announcement.")}`);
  revalidatePath("/announcements");
  redirect("/announcements?deleted=1");
}
