import { createClient } from "@supabase/supabase-js";

import { env } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Anonymous client without cookies, for public data outside a user request
 * (sitemap, OG images). Without `cookies()` those routes can be cached and
 * revalidated. Sees only what RLS allows an anonymous visitor.
 */
export function createSupabasePublicClient() {
  return createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
