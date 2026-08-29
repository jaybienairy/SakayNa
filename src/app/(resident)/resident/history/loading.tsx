import { Skeleton } from "@/components/ui/skeleton";

export default function HistoryLoading() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 sm:px-8 sm:py-12"><div className="mx-auto max-w-4xl"><Skeleton className="h-9 w-40" /><div className="mt-7 space-y-3"><Skeleton className="h-4 w-36" /><Skeleton className="h-10 w-64" /><Skeleton className="h-5 w-full max-w-xl" /></div><div className="mt-8 space-y-4"><Skeleton className="h-28 rounded-2xl" /><Skeleton className="h-28 rounded-2xl" /><Skeleton className="h-28 rounded-2xl" /></div></div></main>;
}
