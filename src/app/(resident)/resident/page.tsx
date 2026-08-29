import Link from "next/link";
import { BellRing, ClipboardPlus, FileClock, History, LogOut, ShieldCheck, UserRound } from "lucide-react";

import { SakayNaLogo } from "@/components/brand/sakay-na-logo";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import { getResidentDashboardData } from "@/features/resident/dashboard-data";
import { NotificationsLink } from "@/features/resident/notifications-link";
import { requireActiveUser } from "@/lib/auth/current-user";

const statusLabels: Record<string, string> = { submitted: "Submitted", under_review: "Under review", awaiting_dispatch: "Awaiting dispatch", assigned: "Driver assigned", accepted: "Assignment accepted", en_route: "En route", arrived: "Driver arrived", transporting: "Transport in progress" };

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default async function ResidentDashboardPage() {
  const [user, dashboard] = await Promise.all([requireActiveUser(["resident"]), getResidentDashboardData()]);
  const firstName = user.profile.fullName.split(" ")[0];

  return <main className="min-h-screen bg-[#fbfcfb] text-slate-950">
    <header className="border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <SakayNaLogo href="/resident" className="scale-110 origin-left" />
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden items-center gap-2 text-right sm:flex"><span className="grid size-10 place-items-center rounded-full bg-emerald-100 text-emerald-800"><UserRound className="size-5" /></span><div><p className="font-bold leading-tight text-slate-900">{user.profile.fullName}</p><p className="text-sm leading-tight text-slate-500">Resident</p></div></div>
          <form action={signOut}><Button type="submit" className="h-10 rounded-xl px-4 sm:h-11 sm:px-6"><LogOut className="mr-2 size-4" /><span className="hidden sm:inline">Sign out</span><span className="sm:hidden">Exit</span></Button></form>
        </div>
      </div>
    </header>

    <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8 sm:py-10">
      <section className="relative overflow-hidden rounded-[1.75rem] bg-[#176c56] px-7 py-9 text-emerald-50 shadow-sm sm:px-12 sm:py-12">
        <div className="absolute -right-14 -top-20 size-72 rounded-full bg-emerald-200/15" /><div className="absolute -bottom-20 right-20 size-48 rounded-full border-[26px] border-emerald-100/15" />
        <div className="relative flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl"><p className="text-sm font-bold tracking-wide text-emerald-100">{greeting()}</p><h1 className="mt-1 text-3xl font-black tracking-tight sm:text-5xl">Welcome back, {firstName}.</h1><p className="mt-3 max-w-xl text-base font-medium leading-6 text-emerald-50/90 sm:text-lg">View your transportation coordination requests and stay informed about updates from Toledo City.</p></div>
          <div className="flex flex-wrap gap-2 sm:justify-end"><NotificationsLink count={dashboard.notifications.length} /><Link prefetch href="/settings" className="inline-flex h-10 items-center gap-2 rounded-lg border border-emerald-100/50 bg-white/10 px-3 text-sm font-bold text-white transition hover:bg-white/20"><UserRound className="size-4" />Settings</Link></div>
        </div>
      </section>

      <section aria-label="Resident quick actions" className="mt-7 grid gap-5 lg:grid-cols-3">
        <article className="flex min-h-72 flex-col rounded-3xl border border-rose-200 bg-rose-50 p-7 shadow-sm"><span className="grid size-12 place-items-center rounded-2xl bg-rose-100 text-rose-700"><ShieldCheck className="size-7" /></span><h2 className="mt-7 text-2xl font-black tracking-tight">Safety notice</h2><p className="mt-2 max-w-sm text-sm leading-6 text-slate-700">Sakay Na coordinates transportation requests. For immediate danger, contact the appropriate emergency service or hotline.</p><Link href="/" className="mt-auto pt-6 text-sm font-bold text-rose-800 hover:underline">Return to service information</Link></article>
        <article className="flex min-h-72 flex-col rounded-3xl border border-amber-100 bg-amber-50 p-7 shadow-sm"><span className="grid size-12 place-items-center rounded-2xl bg-amber-100 text-amber-700"><ClipboardPlus className="size-7" /></span><h2 className="mt-7 text-2xl font-black tracking-tight">Request transportation</h2><p className="mt-2 max-w-sm text-sm leading-6 text-slate-700">Submit the details the city needs to coordinate emergency transport for you or someone in your care.</p><Button asChild className="mt-auto w-full rounded-xl bg-amber-700 hover:bg-amber-800"><Link prefetch href="/resident/request">Start a request</Link></Button></article>
        <article className="flex min-h-72 flex-col rounded-3xl border border-emerald-200 bg-emerald-50 p-7 shadow-sm"><span className="grid size-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-700"><FileClock className="size-7" /></span><h2 className="mt-7 text-2xl font-black tracking-tight">Your requests</h2><p className="mt-2 max-w-sm text-sm leading-6 text-slate-700">Review active coordination requests, previous trips, and their latest status updates.</p><Button asChild className="mt-auto w-full rounded-xl"><Link prefetch href="/resident/history">View request history</Link></Button></article>
      </section>

      <section className="mt-12" aria-labelledby="activity-heading">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">Resident workspace</p><h2 id="activity-heading" className="mt-1 text-3xl font-black tracking-tight">Recent activity</h2></div><Link prefetch href="/resident/notifications" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:underline"><BellRing className="size-4" />View notifications</Link></div>
        {dashboard.requests.length === 0 ? <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><EmptyState icon={History} title="No active requests" description="Your request updates will appear here after you submit transportation details." action={<Button asChild><Link href="/resident/request">Request transportation</Link></Button>} className="min-h-56" /></div> : <div className="mt-5 space-y-4">{dashboard.requests.map((request) => <Link key={request.id} href={`/resident/history/${request.id}`} className="group flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-6"><div><p className="text-lg font-black text-slate-950 group-hover:text-emerald-800">{request.public_reference}</p><p className="mt-1 text-sm leading-5 text-slate-600">Transport coordination request · Updated {formatDate(request.updated_at)}</p></div><div className="flex items-center gap-2"><span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-900">{statusLabels[request.status] ?? request.status}</span><span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold capitalize text-slate-700">{request.priority}</span></div></Link>)}</div>}
      </section>
    </div>
  </main>;
}
