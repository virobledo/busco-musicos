import { NextResponse, type NextRequest } from "next/server";

import { createServerClient } from "@supabase/ssr";

import { env } from "@/lib/env";
import type { Database } from "@/types/database";

/** Routes that require a session. Everything else is public. */
const PRIVATE_ROUTES = ["/avisos/nuevo", "/mis-avisos", "/nueva-contrasena"];

function isPrivateRoute(pathname: string) {
  return (
    PRIVATE_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    ) || /^\/avisos\/[^/]+\/editar$/.test(pathname)
  );
}

/**
 * Refreshes the session token on every request and rewrites it into the cookies.
 *
 * Without this, Server Components would end up reading an expired access token
 * (they can't write cookies to renew it themselves).
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // IMPORTANT: `getUser()` validates the token against the Auth server. Don't
  // replace it with `getSession()`, which trusts the cookie without verifying it.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;

  if (!user && isPrivateRoute(pathname)) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.search = "";
    login.searchParams.set("redirectTo", `${pathname}${search}`);
    return NextResponse.redirect(login);
  }

  if (user && (pathname === "/login" || pathname === "/registro")) {
    const home = request.nextUrl.clone();
    home.pathname = "/mis-avisos";
    home.search = "";
    return NextResponse.redirect(home);
  }

  return response;
}
