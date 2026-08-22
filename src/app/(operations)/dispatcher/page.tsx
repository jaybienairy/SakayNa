import { CarFront, LayoutDashboard, MapPinned } from "lucide-react";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { DispatcherMapPanel } from "@/features/dispatcher/dispatcher-map-panel";
import { getDispatcherDashboardData } from "@/features/dispatcher/dispatcher-data";
import { requireActiveUser } from "@/lib/auth/current-user";

export const metadata = { title: "Dispatcher operations" };

export default async function DispatcherPage() {
  const user = await requireActiveUser(["dispatcher", "administrator"]);
  const data = await getDispatcherDashboardData();

  return <DashboardLayout title="Dispatcher operations" navigation={[{ label: "Live operations", href: "/dispatcher", icon: LayoutDashboard, active: true }, { label: "Resource overview", href: "/dispatcher", icon: CarFront }, { label: "Toledo map", href: "/dispatcher", icon: MapPinned }]} userMenu={{ fullName: user.profile.fullName, roleLabel: user.roles.includes("administrator") ? "Administrator" : "Dispatcher" }}><div className="mb-6"><p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-700">Operations control</p><h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">Dispatch workspace</h1><p className="mt-2 text-sm text-slate-600">Monitor active transport coordination requests and available city resources.</p></div><DispatcherMapPanel {...data} /></DashboardLayout>;
}
