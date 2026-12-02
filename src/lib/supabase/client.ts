"use client";

import { createBrowserClient } from "@supabase/ssr";

import { env } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Supabase client for the browser (Client Components).
 *
 * Used for what has to happen client-side: uploading images to Storage.
 * Everything else (reads and writes on `avisos`) goes through Server
 * Components and Server Actions with the client from `server.ts`.
 *
 * `createBrowserClient` memoizes internally, so calling it from several
 * components doesn't create several connections.
 */
export function createSupabaseBrowserClient() {
  return createBrowserClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}
