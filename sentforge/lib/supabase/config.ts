/**
 * Client-safe check (uses only NEXT_PUBLIC_* vars) for whether Supabase is
 * actually configured vs. the local placeholders. Safe to import anywhere.
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  return (
    url.includes(".supabase.co") &&
    !url.includes("placeholder") &&
    key.length > 20 &&
    !key.includes("placeholder")
  );
}
