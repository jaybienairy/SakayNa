import Link from "next/link";
import { ArrowLeft, History } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { getRequestHistory, requestStatusLabels } from "@/features/emergency-requests/history";
import { requireActiveUser } from "@/lib/auth/current-user";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

export default async function RequestHistoryPage() {
  await requireActiveUser(["resident"]);
  const requests = await getRequestHistory();

  return <main className="min-h-screen bg-slate-50 px-5 py-8 sm:px-8 sm:py-12">
    <div className="mx-auto max-w-4xl">
      <Button variant="ghost" asChild className="-ml-3 gap-2"><Link href="/resident"><ArrowLeft className="size-4" />Back to dashboard</Link></Button>
      <header className="mt-7"><p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">Resident requests</p><h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Request history</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Review your emergency transportation coordination requests and their current status.</p></header>

      <section className="mt-8" aria-label="Request history">
        {requests.length === 0 ? <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><EmptyState icon={History} title="No requests yet" description="Submitted transportation coordination requests will appear here." className="min-h-64" /></div> : <div className="space-y-4">{requests.map((request) => <Link key={request.id} href={`/resident/history/${request.id}`} className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"><div><p className="font-black text-slate-900 group-hover:text-emerald-800">{request.public_reference}</p><p className="mt-1 text-sm text-slate-500">For {request.requested_for_name} · Submitted {formatDate(request.created_at)}</p></div><div className="flex items-center gap-2"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">{requestStatusLabels[request.status] ?? request.status}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-600">{request.priority}</span></div></Link>)}</div>}
      </section>
    </div>
  </main>;
}
