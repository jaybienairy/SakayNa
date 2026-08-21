import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/env";
import { isAppRole, type AppRole } from "@/lib/auth/roles";

const routeAuthorization: ReadonlyArray<{ path: string; roles?: readonly AppRole[] }> = [
  // `undefined` means any active application role.
  { path: "/account" },
  { path: "/settings", roles: ["resident"] },
  { path: "/resident", roles: ["resident"] },
  { path: "/dispatcher", roles: ["dispatcher", "administrator"] },
];
const authPaths = ["/login", "/register", "/forgot-password", "/reset-password"];

function workspaceForRoles(activeRoles: readonly AppRole[]) {
  if (activeRoles.includes("dispatcher") || activeRoles.includes("administrator")) return "/dispatcher";
  if (activeRoles.includes("resident")) return "/resident";
  return "/account";
}

/** Refreshes Supabase session cookies and applies authentication-only redirects. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, publishableKey } = getSupabasePublicConfig();
  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user: verifiedUser }, error: userError } = await supabase.auth.getUser();
  // Only a successfully verified Supabase user may trigger an automatic
  // workspace redirect. An expired or otherwise invalid cookie must leave
  // /login available so the person can authenticate again.
  const user = userError ? null : verifiedUser;
  const pathname = request.nextUrl.pathname;
  // A redirect from Proxy changes a Server Action response into a page response.
  // Next's action client cannot consume that response and shows "unexpected
  // response". Actions authorize themselves, so only refresh their session here.
  if (request.headers.has("next-action")) return response;

  const rule = routeAuthorization.find(({ path }) => pathname === path || pathname.startsWith(`${path}/`));

  if (!user && rule) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    return NextResponse.redirect(redirectUrl);
  }

  if (!user) return response;

  const [{ data: roleRows }, { data: account }] = await Promise.all([
    supabase.from("user_roles").select("role").is("revoked_at", null),
    supabase.from("user_accounts").select("state").eq("user_id", user.id).maybeSingle(),
  ]);
  const assignedRoles = (roleRows ?? []).map((row) => row.role).filter(isAppRole);
  const activeRoles = account?.state === "active" ? assignedRoles : [];

  if (rule && activeRoles.length === 0) return NextResponse.redirect(new URL("/account-suspended", request.url));
  if (rule?.roles && !activeRoles.some((role) => rule.roles?.includes(role))) return NextResponse.redirect(new URL("/unauthorized", request.url));
  if (authPaths.includes(pathname)) {
    const destination = workspaceForRoles(activeRoles);
    return NextResponse.redirect(new URL(activeRoles.length ? destination : "/account-suspended", request.url));
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
