import Link from "next/link";
import { Bell, CarFront, History, Home, LayoutGrid, MapPinned, PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { SakayNaLogo } from "@/components/brand/sakay-na-logo";
import { cn } from "@/lib/utils";

export type SidebarIcon = "overview" | "resources" | "map" | "home" | "history" | "notifications";
export type SidebarItem = { label: string; href: string; icon?: SidebarIcon; active?: boolean };
const sidebarIcons = { overview: LayoutGrid, resources: CarFront, map: MapPinned, home: Home, history: History, notifications: Bell };
export function AppSidebar({ items = [], footer, className, collapsed = false, onCollapsedChange }: { items?: SidebarItem[]; footer?: React.ReactNode; className?: string; collapsed?: boolean; onCollapsedChange?: () => void }) {
  return <aside className={cn("flex shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white transition-[width] duration-200", collapsed ? "w-20" : "w-64", className)}><div className={cn("flex h-[73px] items-center border-b border-slate-200", collapsed ? "justify-center px-2" : "justify-between px-5")}><SakayNaLogo href="/dispatcher" iconOnly={collapsed} /><button type="button" onClick={onCollapsedChange} className="grid size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-emerald-800" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}</button></div><nav className={cn("flex-1 space-y-1", collapsed ? "p-2" : "p-3")} aria-label="Workspace navigation">{items.map(({ label, href, icon, active }) => { const Icon = icon ? sidebarIcons[icon] : LayoutGrid; return <Link key={href} href={href} title={collapsed ? label : undefined} className={cn("flex items-center rounded-lg py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800", collapsed ? "justify-center px-2" : "gap-3 px-3", active && "bg-emerald-50 text-emerald-800")}><Icon className="size-4 shrink-0" /><span className={cn(collapsed && "sr-only")}>{label}</span></Link>; })}</nav>{footer && <div className={cn("border-t border-slate-200", collapsed ? "p-2" : "p-3")}>{footer}</div>}</aside>;
}
