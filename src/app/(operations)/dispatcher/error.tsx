"use client";

import { useEffect } from "react";
import { Radio } from "lucide-react";

import { SakayNaLogo } from "@/components/brand/sakay-na-logo";
import { SessionRecoveryActions } from "@/components/auth/session-recovery-actions";
import { ErrorState } from "@/components/shared/error-state";

/** Keeps a dispatcher failure isolated and provides a way out of a redirect loop. */
export default function DispatcherError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Dispatcher workspace error", error); }, [error]);

  return <main className="min-h-screen bg-slate-50"><header className="flex h-[73px] items-center border-b border-slate-200 bg-white px-5 sm:px-7"><SakayNaLogo href="/" /></header><section className="mx-auto grid min-h-[calc(100vh-73px)] max-w-2xl place-items-center p-6"><ErrorState className="w-full bg-white shadow-sm" title="Dispatcher workspace is temporarily unavailable" description="Your account remains signed in. Try loading the workspace again, or sign out to return to the login screen." action={<SessionRecoveryActions onRetry={reset} />} /><p className="mt-4 flex items-center gap-2 text-xs text-slate-500"><Radio className="size-3" />If this continues, an administrator should review the dispatcher data-source logs.</p></section></main>;
}
