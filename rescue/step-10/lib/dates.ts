import { TIME_ZONE } from "@/lib/config";

// A date without a time is shown as it is, with no time zone conversion.
export function showDate(f: string): string {
  const [a, m, d] = f.split("-").map(Number);
  return new Date(Date.UTC(a ?? 1970, (m ?? 1) - 1, d ?? 1)).toLocaleDateString("en-US", { dateStyle: "full", timeZone: "UTC" });
}

// "18:30:00" -> "6:30 p.m."
export function showTime(h: string): string {
  const [hh, mm] = h.split(":").map(Number);
  const H = hh ?? 0;
  return `${H % 12 === 0 ? 12 : H % 12}:${String(mm ?? 0).padStart(2, "0")} ${H < 12 ? "a.m." : "p.m."}`;
}

// Today's date in the association's time zone, as YYYY-MM-DD.
export function todayHere(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
}
