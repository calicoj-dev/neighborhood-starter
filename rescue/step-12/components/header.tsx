import Link from "next/link";
import { signOut } from "@/app/sign-in/actions";
import { APP_NAME } from "@/lib/config";

// Add every new section here so it shows in the menu.
const SECTIONS: { name: string; href: string }[] = [{ name: "Announcements", href: "/announcements" }, { name: "Meetings", href: "/meetings" }, { name: "Documents", href: "/documents" }];

export function Header({ name }: { name?: string }) {
  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="font-semibold text-primary">{APP_NAME}</Link>
        {name !== undefined && (
          <nav className="flex flex-wrap gap-x-5 gap-y-1 text-base">
            {SECTIONS.map((s) => (
              <Link key={s.href} href={s.href} className="py-2 text-stone-700 hover:text-stone-900">{s.name}</Link>
            ))}
          </nav>
        )}
        <div className="ml-auto flex items-center gap-4 text-base">
          {name !== undefined ? (
            <>
              <Link href="/profile" className="py-2 text-stone-700 hover:text-stone-900">{name || "My profile"}</Link>
              <form action={signOut}><button className="py-2 text-stone-700 underline hover:text-stone-900">Sign out</button></form>
            </>
          ) : (
            <Link href="/sign-in" className="py-2 text-stone-700 underline hover:text-stone-900">Sign in</Link>
          )}
        </div>
      </div>
    </header>
  );
}
