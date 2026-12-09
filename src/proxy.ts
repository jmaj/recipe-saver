import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnv } from "@/lib/supabase/env";
import { checkActivity, LAST_SEEN_COOKIE, LAST_SEEN_MAX_AGE_S } from "@/lib/auth/activity";

// Refreshes the Supabase session on each request and sends signed-out
// visitors to the sign-in page. This is an early check only: pages and
// actions still check the user themselves (src/lib/auth.ts).
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const cacheHeaders: Record<string, string> = {};
  const { url, key } = supabaseEnv();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        Object.assign(cacheHeaders, headers);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);
  const onSignIn = request.nextUrl.pathname.startsWith("/sign-in");

  const activity = signedIn ? checkActivity(request.cookies.get(LAST_SEEN_COOKIE)?.value, Date.now()) : "fresh";
  if (activity === "expired") {
    // 30 days without use: end this device's session (other devices stay signed in).
    await supabase.auth.signOut({ scope: "local" });
    const signInUrl = request.nextUrl.clone();
    signInUrl.pathname = "/sign-in";
    signInUrl.search = "?away=1";
    const redirect = withCookies(NextResponse.redirect(signInUrl), response, cacheHeaders);
    redirect.cookies.delete(LAST_SEEN_COOKIE);
    return redirect;
  }

  if (!signedIn && !onSignIn) {
    const signInUrl = request.nextUrl.clone();
    signInUrl.pathname = "/sign-in";
    signInUrl.search = "";
    const destination = request.nextUrl.pathname + request.nextUrl.search;
    if (destination !== "/") signInUrl.searchParams.set("next", destination);
    return withCookies(NextResponse.redirect(signInUrl), response, cacheHeaders);
  }
  if (signedIn && onSignIn) {
    const home = request.nextUrl.clone();
    home.pathname = "/";
    home.search = "";
    return withCookies(NextResponse.redirect(home), response, cacheHeaders);
  }

  if (activity === "touch") {
    response.cookies.set(LAST_SEEN_COOKIE, String(Date.now()), {
      httpOnly: true,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
      path: "/",
      maxAge: LAST_SEEN_MAX_AGE_S,
    });
  }
  for (const [name, value] of Object.entries(cacheHeaders)) {
    response.headers.set(name, value);
  }
  return response;
}

// A redirect is a new response, so it needs the refreshed cookies and the
// no-cache headers copied onto it.
function withCookies(
  target: NextResponse,
  source: NextResponse,
  headers: Record<string, string>,
) {
  for (const cookie of source.cookies.getAll()) {
    target.cookies.set(cookie);
  }
  for (const [name, value] of Object.entries(headers)) {
    target.headers.set(name, value);
  }
  return target;
}

export const config = {
  // Skip static files, images, the design drafts and the app manifest.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|design/|manifest.webmanifest|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
