"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Activity, Ambulance, CircleDot, Filter, MapPin, Radio, UsersRound } from "lucide-react";

import { createClient } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";
import type { DispatcherDriver, DispatcherRequest, DispatcherVehicle } from "./dispatcher-data";

const DispatcherLiveMap = dynamic(() => import("./dispatcher-live-map").then((module) => module.DispatcherLiveMap), { ssr: false, loading: () => <div className="grid h-full min-h-[570px] place-items-center bg-emerald-50 text-sm font-semibold text-emerald-800">Loading Toledo map…</div> });
function Toggle({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} className={cn("rounded-lg border px-2.5 py-1.5 text-xs font-bold transition", active ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50")}>{children}</button>;
}

export function DispatcherMapPanel({ requests, drivers, vehicles, stats }: { requests: DispatcherRequest[]; drivers: DispatcherDriver[]; vehicles: DispatcherVehicle[]; stats: { pending: number; active: number; availableDrivers: number; availableVehicles: number } }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | undefined>(requests[0]?.id);
  const [showDrivers, setShowDrivers] = useState(true);
  const [showVehicles, setShowVehicles] = useState(true);
  const [showPending, setShowPending] = useState(true);
  const [showActive, setShowActive] = useState(true);
  const [priorities, setPriorities] = useState<Record<string, boolean>>({ critical: true, high: true, standard: true, low: true });
  const [category, setCategory] = useState("all");

  useEffect(() => {
    const channel = createClient().channel("dispatcher-map-refresh").on("postgres_changes", { event: "*", schema: "public", table: "emergency_requests" }, () => router.refresh()).on("postgres_changes", { event: "*", schema: "public", table: "driver_current_locations" }, () => router.refresh()).subscribe();
    return () => { void createClient().removeChannel(channel); };
  }, [router]);

  const categories = useMemo(() => Array.from(new Set(requests.map((request) => request.category))).sort(), [requests]);
  const visibleRequests = useMemo(() => requests.filter((request) => priorities[request.priority] && (category === "all" || request.category === category)), [category, priorities, requests]);
  const selectedRequest = visibleRequests.find((request) => request.id === selectedId);

  return <div className="grid gap-5 xl:grid-cols-[23rem_minmax(0,1fr)]">
    <aside className="order-2 space-y-4 xl:order-1 xl:max-h-[calc(100vh-11rem)] xl:overflow-y-auto xl:pr-1">
      <div className="grid grid-cols-2 gap-3"><Stat icon={CircleDot} label="Pending" value={stats.pending} tone="amber" /><Stat icon={Activity} label="Active trips" value={stats.active} tone="emerald" /><Stat icon={UsersRound} label="Available drivers" value={stats.availableDrivers} tone="sky" /><Stat icon={Ambulance} label="Available vehicles" value={stats.availableVehicles} tone="violet" /></div>
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center gap-2"><Filter className="size-4 text-emerald-700" /><h2 className="font-bold">Map filters</h2></div><div className="mt-3 flex flex-wrap gap-2"><Toggle active={showPending} onClick={() => setShowPending((value) => !value)}>Pending</Toggle><Toggle active={showActive} onClick={() => setShowActive((value) => !value)}>Active</Toggle><Toggle active={showDrivers} onClick={() => setShowDrivers((value) => !value)}>Drivers</Toggle><Toggle active={showVehicles} onClick={() => setShowVehicles((value) => !value)}>Vehicles</Toggle></div><p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Priority</p><div className="mt-2 flex flex-wrap gap-2">{["critical", "high", "standard", "low"].map((priority) => <Toggle key={priority} active={priorities[priority]} onClick={() => setPriorities((current) => ({ ...current, [priority]: !current[priority] }))}>{priority}</Toggle>)}</div><label className="mt-4 block text-xs font-bold uppercase tracking-wide text-slate-500">Request type<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm font-medium text-slate-700"><option value="all">All request types</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label></section>
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><div><h2 className="font-bold">Request queue</h2><p className="text-xs text-slate-500">Select to locate on the map</p></div><span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">{visibleRequests.length}</span></div><div className="divide-y divide-slate-100">{visibleRequests.length ? visibleRequests.map((request) => <button type="button" key={request.id} onClick={() => setSelectedId(request.id)} className={cn("w-full px-4 py-3 text-left transition hover:bg-emerald-50", selectedId === request.id && "bg-emerald-50")}> <div className="flex items-start justify-between gap-2"><div><p className="font-bold text-slate-900">{request.reference}</p><p className="mt-0.5 text-xs text-slate-600">{request.requestedFor} · {request.category}</p></div><PriorityBadge priority={request.priority} /></div><p className="mt-2 flex items-center gap-1 text-xs text-slate-500"><MapPin className="size-3" />{request.barangay}</p></button>) : <p className="p-6 text-center text-sm text-slate-500">No requests match these filters.</p>}</div></section>
    </aside>
    <section className="order-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:order-2"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3"><div><div className="flex items-center gap-2"><Radio className="size-4 text-emerald-700" /><h1 className="font-bold text-slate-900">Live Toledo operations map</h1></div><p className="mt-0.5 text-xs text-slate-500">OpenStreetMap · requests and resources refresh automatically</p></div><div className="flex items-center gap-3 text-xs font-bold"><Legend color="bg-rose-600" label="Critical" /><Legend color="bg-amber-500" label="High" /><Legend color="bg-emerald-700" label="Standard" /><Legend color="bg-sky-600" label="Driver" /></div></div><div className="relative"><DispatcherLiveMap requests={visibleRequests} drivers={drivers} vehicles={vehicles} selectedRequest={selectedRequest} showDrivers={showDrivers} showVehicles={showVehicles} showPending={showPending} showActive={showActive} onSelectRequest={setSelectedId} />{selectedRequest && <div className="absolute bottom-4 left-4 max-w-xs rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur"><div className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-emerald-700" /><div><p className="font-bold">{selectedRequest.reference}</p><p className="text-xs text-slate-600">{selectedRequest.address}, {selectedRequest.barangay}</p></div></div></div>}</div></section>
  </div>;
}

function Stat({ icon: Icon, label, value, tone }: { icon: typeof Activity; label: string; value: number; tone: "amber" | "emerald" | "sky" | "violet" }) { const tones = { amber: "bg-amber-50 text-amber-700", emerald: "bg-emerald-50 text-emerald-700", sky: "bg-sky-50 text-sky-700", violet: "bg-violet-50 text-violet-700" }; return <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm"><div className={cn("grid size-8 place-items-center rounded-lg", tones[tone])}><Icon className="size-4" /></div><p className="mt-3 text-2xl font-black tracking-tight">{value}</p><p className="text-xs font-medium text-slate-500">{label}</p></div>; }
function PriorityBadge({ priority }: { priority: string }) { return <span className={cn("rounded-full px-2 py-1 text-[10px] font-black uppercase", priority === "critical" ? "bg-rose-100 text-rose-700" : priority === "high" ? "bg-amber-100 text-amber-800" : priority === "low" ? "bg-slate-100 text-slate-700" : "bg-emerald-100 text-emerald-800")}>{priority}</span>; }
function Legend({ color, label }: { color: string; label: string }) { return <span className="flex items-center gap-1"><i className={cn("size-2 rounded-full", color)} />{label}</span>; }
