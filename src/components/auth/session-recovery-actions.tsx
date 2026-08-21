"use client";

import { useState } from "react";
import { LogOut, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/browser";

/** Client-side escape hatch for a broken protected route or stale browser session. */
export function SessionRecoveryActions({ onRetry, className }: { onRetry: () => void; className?: string }) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function clearSession() {
    setIsSigningOut(true);
    await createClient().auth.signOut({ scope: "local" });
    router.replace("/login");
    router.refresh();
  }

  return <div className={className ?? "flex flex-wrap justify-center gap-3"}><Button type="button" variant="outline" onClick={onRetry}><RefreshCw className="mr-2 size-4" />Try again</Button><Button type="button" onClick={clearSession} disabled={isSigningOut}><LogOut className="mr-2 size-4" />{isSigningOut ? "Signing out…" : "Sign out and return to login"}</Button></div>;
}
