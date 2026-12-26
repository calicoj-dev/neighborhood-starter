"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const MAX_SIZE = 4 * 1024 * 1024;

export async function uploadDocument(form: FormData) {
  const title = String(form.get("title") ?? "").trim();
  const date = String(form.get("date") ?? "");
  const pdf = form.get("file");
  const fail = (m: string) => redirect(`/documents?error=${encodeURIComponent(m)}`);
  if (!title) fail("Write the title.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("Choose the date.");
  if (!(pdf instanceof File) || pdf.size === 0) fail("Choose a PDF file.");
  const file = pdf as File;
  if (file.type !== "application/pdf") fail("The file must be a PDF.");
  if (file.size > MAX_SIZE) fail("The PDF is over 4 MB. Choose a lighter one.");

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/sign-in");
  const name = crypto.randomUUID() + ".pdf";
  const { error: uploadError } = await supabase.storage.from("documents").upload(name, file, { contentType: "application/pdf" });
  if (uploadError) fail(uploadError.message);
  const { error } = await supabase.from("documents").insert({ title, date, file: name });
  if (error) {
    await supabase.storage.from("documents").remove([name]);
    fail(error.message);
  }
  revalidatePath("/documents");
  redirect("/documents?posted=1");
}

export async function deleteDocument(form: FormData) {
  const id = String(form.get("id") ?? "");
  const file = String(form.get("file") ?? "");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/sign-in");
  const { error } = await supabase.from("documents").delete().eq("id", id);
  if (error) redirect(`/documents?error=${encodeURIComponent(error.message)}`);
  if (file) await supabase.storage.from("documents").remove([file]);
  revalidatePath("/documents");
  redirect("/documents?deleted=1");
}
