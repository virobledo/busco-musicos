import { redirect } from "next/navigation";

import type { User } from "@supabase/supabase-js";

import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * The current session's user, or `null` if nobody is logged in.
 *
 * Uses `getUser()` (not `getSession()`) because it validates the token against
 * the Auth server instead of trusting the cookie.
 */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * Same as `getCurrentUser`, but redirects to login when there's no session.
 * The proxy (`src/proxy.ts`) already protects these routes; this is the second
 * barrier, so no page or action depends on it alone.
 */
export async function requireUser(redirectTo?: string): Promise<User> {
  const user = await getCurrentUser();

  if (!user) {
    const destination = redirectTo
      ? `/login?redirectTo=${encodeURIComponent(redirectTo)}`
      : "/login";
    redirect(destination);
  }

  return user;
}
