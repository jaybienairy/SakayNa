import { Skeleton } from "@/components/ui/skeleton";

export default function NotificationsLoading() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 sm:px-8 sm:py-12"><div className="mx-auto max-w-4xl"><Skeleton className="h-4 w-40" /><Skeleton className="mt-3 h-10 w-52" /><Skeleton className="mt-3 h-5 w-full max-w-xl" /><div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"><Skeleton className="h-20" /><Skeleton className="mt-5 h-20" /><Skeleton className="mt-5 h-20" /></div></div></main>;
}
