import { supabaseConnected } from "@/lib/config";
import { tableMissing } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  email: string;
  name: string;
  role: "neighbor" | "board";
  missingTable: boolean;
};

// The person using the app, or null if they are not signed in.
export async function currentProfile(): Promise<Profile | null> {
  if (!supabaseConnected()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: row, error } = await supabase.from("profiles").select("name, role").eq("id", data.user.id).maybeSingle();
  return {
    id: data.user.id,
    email: data.user.email ?? "",
    name: row?.name ?? "",
    role: row?.role === "board" ? "board" : "neighbor",
    missingTable: tableMissing(error),
  };
}
