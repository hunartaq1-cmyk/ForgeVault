import { redirect } from "next/navigation";
import { getOptionalUser } from "@/lib/auth";
import { AppHeader } from "@/components/layout/app-header";

/**
 * Authenticated area. We verify the user server-side here (defence in depth —
 * proxy.ts already did an optimistic check). If there's no user, bounce to
 * login. This forces dynamic rendering, which is correct for private pages.
 */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getOptionalUser();
  if (!user) redirect("/login");

  return (
    <>
      <AppHeader email={user.email ?? null} />
      <main className="flex-1">{children}</main>
    </>
  );
}
