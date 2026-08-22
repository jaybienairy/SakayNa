"use client";

import { useState } from "react";
import { LogOut, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/browser";

export type WorkspaceUserMenuProps = { fullName: string; roleLabel: string };

/** A client-owned account control so it can safely live inside the collapsible client shell. */
export function WorkspaceUserMenu({ fullName, roleLabel }: WorkspaceUserMenuProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    await createClient().auth.signOut({ scope: "local" });
    router.replace("/login");
    router.refresh();
  }

  return <><div className="hidden items-center gap-2 text-right sm:flex"><span className="grid size-9 place-items-center rounded-full bg-emerald-100 text-emerald-800"><UserRound className="size-4" /></span><div><p className="text-sm font-bold leading-tight text-slate-900">{fullName}</p><p className="text-xs leading-tight text-slate-500">{roleLabel}</p></div></div><Button type="button" size="sm" className="h-9 rounded-lg" onClick={handleSignOut} disabled={isSigningOut}><LogOut className="mr-2 size-4" /><span className="hidden sm:inline">{isSigningOut ? "Signing out…" : "Log out"}</span><span className="sm:hidden">Exit</span></Button></>;
}
