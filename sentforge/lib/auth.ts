import "server-only";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Returns the current user, or null. Never throws — if Supabase isn't
 * configured yet (placeholder env) or the network call fails, we simply treat
 * the visitor as logged out so public pages still render.
 */
export async function getOptionalUser(): Promise<User | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user ?? null;
  } catch {
    return null;
  }
}
