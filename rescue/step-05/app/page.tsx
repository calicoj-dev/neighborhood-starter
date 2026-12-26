import Link from "next/link";
import { ConnectSupabaseNotice } from "@/components/steps";
import { ASSOCIATION, supabaseConnected } from "@/lib/config";
import { currentProfile } from "@/lib/profile";

// Home page. Everyone sees it, with or without an account.
export default async function Home() {
  const profile = await currentProfile();
  return (
    <div className="space-y-6">
      <section className="card border-l-4 border-l-accent">
        <h2 className="text-2xl font-bold">Next meeting</h2>
        <p className="mt-1 text-stone-700">We will post the date soon.</p>
      </section>

      <section className="rounded-2xl bg-primary px-6 py-10 text-white">
        <p className="text-base opacity-90">Neighborhood association · {ASSOCIATION.city}</p>
        <h1 className="mt-1 text-3xl font-bold">{ASSOCIATION.neighborhood}</h1>
        <p className="mt-3 max-w-xl">{ASSOCIATION.welcome}</p>
        {supabaseConnected() && !profile && (
          <Link href="/sign-up" className="mt-6 inline-flex min-h-12 rounded-lg bg-white px-5 py-3 text-base font-medium text-stone-900">Create my account</Link>
        )}
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold">Contact</h2>
        <ul className="mt-2 space-y-1 text-stone-700">
          <li>{ASSOCIATION.address}</li>
          <li>{ASSOCIATION.phone}</li>
          <li>{ASSOCIATION.email}</li>
        </ul>
      </section>

      {!supabaseConnected() && <ConnectSupabaseNotice />}
      <p className="text-center text-sm text-stone-600">Practice app. It does not replace the association's official records.</p>
    </div>
  );
}
