import { cookies } from "next/headers";

import { createServerClient } from "@supabase/ssr";

import { env } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Supabase client for the server: Server Components, Server Actions and
 * Route Handlers.
 *
 * One is created per request (never store the instance in a module-level
 * variable) because it is tied to that request's session cookies.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Components can't write cookies. Ignored on purpose: the
            // proxy (`src/proxy.ts`) already refreshes the session and
            // persists the new cookies.
          }
        },
      },
    },
  );
}
