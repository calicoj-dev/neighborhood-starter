import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/header";
import { ASSOCIATION, APP_NAME } from "@/lib/config";
import { currentProfile } from "@/lib/profile";

// The app depends on who is visiting: it is never built ahead of time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: APP_NAME,
  description: `Neighborhood association of ${ASSOCIATION.neighborhood}, ${ASSOCIATION.city}`,
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const profile = await currentProfile();
  return (
    <html lang="en">
      <body>
        <Header name={profile?.name} />
        <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
