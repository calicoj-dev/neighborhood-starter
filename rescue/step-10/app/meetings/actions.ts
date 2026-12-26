"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function postMeeting(form: FormData) {
  const field = (n: string) => String(form.get(n) ?? "").trim();
  const title = field("title");
  const date = field("date");
  const time = field("time");
  const place = field("place");
  const topics = field("topics");
  const fail = (m: string) => redirect(`/meetings?error=${encodeURIComponent(m)}`);
  if (!title || !place) fail("Write the title and the place.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("Choose the date.");
  if (!/^\d{2}:\d{2}$/.test(time)) fail("Choose the time.");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/sign-in");
  const { error } = await supabase.from("meetings").insert({ title, date, time, place, topics });
  if (error) fail(error.message);
  revalidatePath("/meetings");
  revalidatePath("/");
  redirect("/meetings?posted=1");
}

export async function deleteMeeting(form: FormData) {
  const id = String(form.get("id") ?? "");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/sign-in");
  const { error } = await supabase.from("meetings").delete().eq("id", id);
  if (error) redirect(`/meetings?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/meetings");
  revalidatePath("/");
  redirect("/meetings?deleted=1");
}
