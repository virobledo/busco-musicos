import { NextResponse, type NextRequest } from "next/server";

import type { EmailOtpType } from "@supabase/supabase-js";

import { safeInternalPath } from "@/features/auth/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Target of the links Supabase sends by email: signup confirmation and
 * password recovery (`?next=/nueva-contrasena`).
 *
 * Only needed if Authentication → Email → "Confirm email" is on in the
 * dashboard. If it's off (the convenient setting for development), `signUp`
 * returns a session directly and this route isn't used.
 *
 * It has to be declared in Authentication → URL Configuration → Redirect URLs:
 *   http://localhost:3000/auth/confirmar
 *
 * The public URL is `/auth/confirmar`; `next.config.ts` rewrites it to this
 * route (`/auth/confirm`).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const code = searchParams.get("code");
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeInternalPath(searchParams.get("next"), "/mis-avisos");

  if (!code && (!token_hash || !type)) {
    return NextResponse.redirect(
      new URL("/login?error=link_invalido", request.url),
    );
  }

  // Supabase's default email templates use the PKCE flow and come back with
  // `?code=`; custom templates built on `{{ .TokenHash }}` come back with
  // `?token_hash=&type=`. Both are accepted.
  const supabase = await createSupabaseServerClient();
  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : await supabase.auth.verifyOtp({ token_hash: token_hash!, type: type! });

  if (error) {
    return NextResponse.redirect(
      new URL("/login?error=link_vencido", request.url),
    );
  }

  return NextResponse.redirect(new URL(next, request.url));
}
