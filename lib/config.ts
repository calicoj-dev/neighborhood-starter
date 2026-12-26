// Your association's details. They are the first thing you will change.
export const ASSOCIATION = {
  neighborhood: "My Neighborhood",
  city: "Cali",
  welcome: "This is the neighbors' space: the association's news, meetings and documents.",
  address: "Community hall",
  phone: "300 000 0000",
  email: "association@example.com",
};

export const APP_NAME = ASSOCIATION.neighborhood;
export const TIME_ZONE = "America/Bogota";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export function supabaseConnected(): boolean {
  return SUPABASE_URL.startsWith("https://") && SUPABASE_KEY.length > 20;
}
