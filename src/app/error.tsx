"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <main className="grid min-h-screen place-items-center bg-slate-50 p-6"><ErrorState title="We could not load this page" description="An unexpected problem occurred. Please try again." action={<Button onClick={reset}>Try again</Button>} /></main>;
}
