import { Skeleton } from "@/components/ui/skeleton";

export default function RequestDetailsLoading() {
  return <main className="min-h-screen bg-slate-50"><header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-[73px] max-w-5xl items-center px-5 sm:px-8"><Skeleton className="h-9 w-36" /></div></header><div className="mx-auto max-w-5xl space-y-7 px-5 py-8 sm:px-8"><div className="space-y-3"><Skeleton className="h-4 w-52" /><Skeleton className="h-9 w-56" /><Skeleton className="h-5 w-full max-w-xl" /></div><div className="grid gap-5 lg:grid-cols-2"><Skeleton className="h-64 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /></div></div></main>;
}
