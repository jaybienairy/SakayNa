import { CarFront, LayoutDashboard, LogOut, MapPinned, UserRound } from "lucide-react";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import { DispatcherMapPanel } from "@/features/dispatcher/dispatcher-map-panel";
import { getDispatcherDashboardData } from "@/features/dispatcher/dispatcher-data";
import { requireActiveUser } from "@/lib/auth/current-user";

export const metadata = { title: "Dispatcher operations" };

export default async function DispatcherPage() {
  const user = await requireActiveUser(["dispatcher", "administrator"]);
  const data = await getDispatcherDashboardData();

  return <DashboardLayout title="Dispatcher operations" navigation={[{ label: "Live operations", href: "/dispatcher", icon: LayoutDashboard, active: true }, { label: "Resource overview", href: "/dispatcher", icon: CarFront }, { label: "Toledo map", href: "/dispatcher", icon: MapPinned }]} navbarActions={<><div className="hidden items-center gap-2 text-right sm:flex"><span className="grid size-9 place-items-center rounded-full bg-emerald-100 text-emerald-800"><UserRound className="size-4" /></span><div><p className="text-sm font-bold leading-tight text-slate-900">{user.profile.fullName}</p><p className="text-xs leading-tight text-slate-500">{user.roles.includes("administrator") ? "Administrator" : "Dispatcher"}</p></div></div><form action={signOut}><Button type="submit" size="sm" className="h-9 rounded-lg"><LogOut className="mr-2 size-4" /><span className="hidden sm:inline">Log out</span><span className="sm:hidden">Exit</span></Button></form></>}><div className="mb-6"><p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-700">Operations control</p><h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">Dispatch workspace</h1><p className="mt-2 text-sm text-slate-600">Monitor active transport coordination requests and available city resources.</p></div><DispatcherMapPanel {...data} /></DashboardLayout>;
}
