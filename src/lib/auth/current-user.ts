import { redirect } from "next/navigation";
import { cache } from "react";

import { createClient } from "@/lib/supabase/server";
import { hasAnyRole, isAppRole, type AppRole } from "./roles";

export type CurrentUser = {
  id: string;
  email: string | undefined;
  profile: { fullName: string; phoneNumber: string | null; barangay: string | null };
  roles: AppRole[];
};

/**
 * Loads a user through normal RLS-scoped queries. A user may read only their own
 * account state; role and account status are combined here before an application
 * role is treated as active.
 */
export const getCurrentUser = cache(async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [
    { data: profile, error: profileError },
    { data: roleRows, error: rolesError },
    { data: account, error: accountError },
  ] = await Promise.all([
    supabase.from("profiles").select("full_name, phone_number, barangay").eq("id", user.id).single(),
    supabase.from("user_roles").select("role").is("revoked_at", null),
    supabase.from("user_accounts").select("state").eq("user_id", user.id).single(),
  ]);

  if (profileError || !profile || rolesError || accountError || !account) {
    console.error(
      `Unable to load current user: profile=${profileError?.code ?? (profile ? "ok" : "missing")} roles=${rolesError?.code ?? "ok"} account=${accountError?.code ?? (account ? "ok" : "missing")}`,
    );
    throw new Error("Unable to load the authenticated user profile.");
  }

  const assignedRoles = roleRows.map((row) => row.role).filter(isAppRole);

  return {
    id: user.id,
    email: user.email,
    profile: { fullName: profile.full_name, phoneNumber: profile.phone_number, barangay: profile.barangay },
    roles: account.state === "active" ? assignedRoles : [],
  };
});

export async function requireActiveUser(allowedRoles?: readonly AppRole[]) {
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect("/login");
  if (currentUser.roles.length === 0) redirect("/account-suspended");
  if (allowedRoles && !hasAnyRole(currentUser.roles, allowedRoles)) redirect("/unauthorized");
  return currentUser;
}
