"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import {
  Ambulance,
  CarFront,
  CircleDot,
  Clock3,
  LocateFixed,
  MapPin,
  Radio,
  UsersRound,
} from "lucide-react";

import { assignNextAvailableDriver } from "./actions";
import type {
  DispatcherDriver,
  DispatcherRequest,
  DispatcherVehicle,
} from "./dispatcher-data";
import { createClient } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

const DispatcherLiveMap = dynamic(
  () => import("./dispatcher-live-map").then((module) => module.DispatcherLiveMap),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full min-h-[470px] place-items-center bg-emerald-50 text-sm font-semibold text-emerald-800">
        Loading Toledo map…
      </div>
    ),
  },
);

type DashboardStats = {
  pending: number;
  active: number;
  availableDrivers: number;
  availableVehicles: number;
  activeVehicles: number;
  averageResponseMinutes: number | null;
};
type QueueFilter = "all" | "critical" | "high" | "normal";

export function DispatcherMapPanel({
  requests,
  drivers,
  vehicles,
  stats,
}: {
  requests: DispatcherRequest[];
  drivers: DispatcherDriver[];
  vehicles: DispatcherVehicle[];
  stats: DashboardStats;
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | undefined>(requests[0]?.id);
  const [filter, setFilter] = useState<QueueFilter>("all");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isAssigning, startAssigning] = useTransition();

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("dispatcher-operations-refresh")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "emergency_requests" },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "driver_current_locations" },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "drivers" },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "vehicles" },
        () => router.refresh(),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [router]);

  const waitingRequests = useMemo(
    () => requests.filter((request) => ["submitted", "under_review", "awaiting_dispatch"].includes(request.status)),
    [requests],
  );
  const visibleQueue = useMemo(
    () =>
      waitingRequests.filter((request) => {
        if (filter === "all") return true;
        if (filter === "normal") return request.priority === "standard" || request.priority === "low";
        return request.priority === filter;
      }),
    [filter, waitingRequests],
  );
  const selectedRequest = requests.find((request) => request.id === selectedId);
  const availableDrivers = drivers.filter((driver) => driver.dutyStatus === "available");

  function assignDriver(requestId: string) {
    setFeedback(null);
    startAssigning(async () => {
      const result = await assignNextAvailableDriver({ requestId });
      if (result.error) {
        setFeedback(result.error);
        return;
      }
      setFeedback("Driver assignment created. The live workspace has been refreshed.");
      router.refresh();
    });
  }

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Dispatch summary">
        <Metric icon={CarFront} label="Active vehicles" value={stats.activeVehicles} tone="emerald" />
        <Metric icon={CircleDot} label="Pending dispatches" value={stats.pending} tone="amber" />
        <Metric
          icon={Clock3}
          label="Average response time"
          value={stats.averageResponseMinutes === null ? "—" : `${stats.averageResponseMinutes.toFixed(1)} min`}
          tone="sky"
        />
        <Metric icon={UsersRound} label="Available drivers" value={stats.availableDrivers} tone="violet" />
      </section>

      {feedback && (
        <p
          role="status"
          className={cn(
            "mt-4 rounded-xl border px-4 py-3 text-sm font-medium",
            feedback.startsWith("Driver assignment")
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-800",
          )}
        >
          {feedback}
        </p>
      )}

      <section className="mt-5 grid items-start gap-5 xl:grid-cols-12">
        <aside className="xl:col-span-3 xl:max-h-[calc(100vh-13rem)] xl:overflow-y-auto xl:pr-1">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 px-4 py-4 dark:border-slate-800">
              <div>
                <h2 className="font-[family-name:var(--font-heading)] font-bold text-slate-950 dark:text-white">
                  Priority request queue
                </h2>
                <p className="mt-1 text-xs text-slate-500">New resident requests appear here automatically.</p>
              </div>
              <span className="shrink-0 text-xs font-semibold text-slate-500">{waitingRequests.length} waiting</span>
            </div>

            <div className="flex gap-2 overflow-x-auto px-4 py-3" aria-label="Priority filter">
              {(["all", "critical", "high", "normal"] as QueueFilter[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-bold capitalize transition",
                    filter === item
                      ? "border-[#0E6B45] bg-[#0E6B45] text-white"
                      : "border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-[#0E6B45] dark:border-slate-700 dark:text-slate-300",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="space-y-3 px-3 pb-3">
              {visibleQueue.length ? (
                visibleQueue.map((request) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                    selected={request.id === selectedId}
                    isAssigning={isAssigning}
                    canAssign={availableDrivers.length > 0}
                    onSelect={() => setSelectedId(request.id)}
                    onAssign={() => assignDriver(request.id)}
                  />
                ))
              ) : (
                <EmptyPanel message="No transport requests are waiting for dispatch." />
              )}
            </div>
          </section>
        </aside>

        <section className="xl:col-span-6 xl:sticky xl:top-4 xl:h-[calc(100vh-2rem)]">
          <div className="flex h-full min-h-[570px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <LocateFixed className="size-4 text-[#0E6B45]" />
                <div>
                  <h2 className="font-[family-name:var(--font-heading)] font-bold text-slate-950 dark:text-white">
                    Live Toledo operations map
                  </h2>
                  <p className="text-xs text-slate-500">OpenStreetMap with live request and resource coordinates</p>
                </div>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <Radio className="size-3.5" /> Live
              </span>
            </div>
            <div className="min-h-0 flex-1">
              <DispatcherLiveMap
                requests={requests}
                drivers={drivers}
                vehicles={vehicles}
                selectedRequest={selectedRequest}
                onSelectRequest={setSelectedId}
              />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
              <Legend color="bg-rose-600" label="Critical request" />
              <Legend color="bg-amber-500" label="High priority" />
              <Legend color="bg-[#0E6B45]" label="Standard request" />
              <Legend color="bg-sky-600" label="Registered driver" />
            </div>
          </div>
        </section>

        <aside className="xl:col-span-3 xl:max-h-[calc(100vh-13rem)] xl:overflow-y-auto xl:pl-1">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center gap-2">
              <Ambulance className="size-5 text-[#0E6B45]" />
              <div>
                <h2 className="font-[family-name:var(--font-heading)] font-bold text-slate-950 dark:text-white">
                  Unit availability
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {stats.availableDrivers} available · {stats.active} active response{stats.active === 1 ? "" : "s"}
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {drivers.length ? (
                drivers.map((driver) => <DriverCard key={driver.id} driver={driver} />)
              ) : (
                <EmptyPanel message="Registered, verified drivers will appear here." />
              )}
            </div>
          </section>
        </aside>
      </section>
    </>
  );
}

function RequestCard({
  request,
  selected,
  isAssigning,
  canAssign,
  onSelect,
  onAssign,
}: {
  request: DispatcherRequest;
  selected: boolean;
  isAssigning: boolean;
  canAssign: boolean;
  onSelect: () => void;
  onAssign: () => void;
}) {
  return (
    <article
      className={cn(
        "rounded-xl border p-3 transition",
        selected
          ? "border-[#0E6B45] bg-emerald-50/70 dark:bg-emerald-950/30"
          : "border-slate-200 bg-white hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-950",
      )}
    >
      <button type="button" onClick={onSelect} className="w-full text-left">
        <div className="flex items-start justify-between gap-2">
          <PriorityBadge priority={request.priority} />
          <span className="text-[10px] font-bold uppercase text-slate-500">Waiting</span>
        </div>
        <p className="mt-3 truncate text-sm font-bold text-slate-950 dark:text-white">{request.category}</p>
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
          <MapPin className="size-3" /> {request.barangay}
        </p>
        <p className="mt-1 text-xs text-slate-500">{request.reference}</p>
      </button>
      <button
        type="button"
        disabled={isAssigning || !canAssign}
        onClick={onAssign}
        className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-lg bg-[#0E6B45] px-3 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {isAssigning ? "Assigning…" : canAssign ? "Assign driver" : "No driver available"}
      </button>
    </article>
  );
}

function DriverCard({ driver }: { driver: DispatcherDriver }) {
  const available = driver.dutyStatus === "available";
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl border px-3 py-3",
        available
          ? "border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30"
          : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900",
      )}
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{driver.label}</p>
        <p className="text-xs capitalize text-slate-500">{driver.dutyStatus.replace("_", " ")}</p>
      </div>
      <span
        className={cn(
          "rounded-full px-2 py-1 text-[10px] font-black uppercase",
          available ? "bg-[#0E6B45] text-white" : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
        )}
      >
        {available ? "Available" : driver.dutyStatus.replace("_", " ")}
      </span>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Ambulance;
  label: string;
  value: string | number;
  tone: "emerald" | "amber" | "sky" | "violet";
}) {
  const colors = {
    emerald: "bg-emerald-50 text-[#0E6B45] dark:bg-emerald-950",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-950",
    sky: "bg-sky-50 text-sky-700 dark:bg-sky-950",
    violet: "bg-violet-50 text-violet-700 dark:bg-violet-950",
  };
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</p>
        <span className={cn("grid size-8 place-items-center rounded-lg", colors[tone])}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-4 font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
        {value}
      </p>
    </article>
  );
}

function PriorityBadge({ priority }: { priority: DispatcherRequest["priority"] }) {
  const colors = {
    critical: "bg-rose-100 text-rose-700",
    high: "bg-amber-100 text-amber-800",
    standard: "bg-emerald-100 text-emerald-800",
    low: "bg-slate-100 text-slate-700",
  };
  return <span className={cn("rounded-full px-2 py-1 text-[10px] font-black uppercase", colors[priority])}>{priority}</span>;
}

function Legend({ color, label }: { color: string; label: string }) {
  return <span className="flex items-center gap-1.5"><i className={cn("size-2 rounded-full", color)} />{label}</span>;
}

function EmptyPanel({ message }: { message: string }) {
  return <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-sm text-slate-500 dark:border-slate-700">{message}</p>;
}
