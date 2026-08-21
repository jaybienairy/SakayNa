import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { LayoutGrid } from "lucide-react";

import { SakayNaLogo } from "@/components/brand/sakay-na-logo";
import { cn } from "@/lib/utils";

export type SidebarItem = { label: string; href: string; icon?: LucideIcon; active?: boolean };
export function AppSidebar({ items = [], footer, className }: { items?: SidebarItem[]; footer?: React.ReactNode; className?: string }) {
  return <aside className={cn("flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white", className)}><div className="flex h-[73px] items-center border-b border-slate-200 px-5"><SakayNaLogo /></div><nav className="flex-1 space-y-1 p-3" aria-label="Workspace navigation">{items.map(({ label, href, icon: Icon = LayoutGrid, active }) => <Link key={href} href={href} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800", active && "bg-emerald-50 text-emerald-800")}><Icon className="size-4" />{label}</Link>)}</nav>{footer && <div className="border-t border-slate-200 p-3">{footer}</div>}</aside>;
}
