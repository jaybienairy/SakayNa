import { Skeleton } from "@/components/ui/skeleton";

/** Immediate feedback while a resident route is loading or compiling. */
export default function ResidentLoading() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 sm:px-8 sm:py-12"><div className="mx-auto max-w-7xl space-y-6"><Skeleton className="h-10 w-40" /><Skeleton className="h-56 w-full rounded-3xl" /><div className="grid gap-5 lg:grid-cols-3"><Skeleton className="h-64 rounded-3xl" /><Skeleton className="h-64 rounded-3xl" /><Skeleton className="h-64 rounded-3xl" /></div><Skeleton className="h-40 w-full rounded-3xl" /></div></main>;
}
