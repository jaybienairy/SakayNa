import { Skeleton } from "@/components/ui/skeleton";

export default function RequestLoading() {
  return <main className="min-h-screen bg-slate-50"><header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-[73px] max-w-5xl items-center px-5 sm:px-8"><Skeleton className="h-9 w-40" /></div></header><div className="mx-auto max-w-5xl space-y-7 px-5 py-8 sm:px-8 sm:py-10"><div className="space-y-3"><Skeleton className="h-4 w-44" /><Skeleton className="h-9 w-80 max-w-full" /><Skeleton className="h-5 w-full max-w-2xl" /></div><div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><Skeleton className="h-6 w-44" /><div className="mt-6 grid gap-5 md:grid-cols-2"><Skeleton className="h-11 md:col-span-2" /><Skeleton className="h-11" /><Skeleton className="h-11" /><Skeleton className="h-36 md:col-span-2" /></div></div></div></main>;
}
