"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import type { SidebarItem } from "./app-sidebar";
import { AppNavbar } from "./app-navbar";
import { AppSidebar } from "./app-sidebar";

/** Presentational shell only. Screens supply navigation, title, and content. */
export function DashboardLayout({ children, navigation = [], title, sidebarFooter, navbarActions }: { children: ReactNode; navigation?: SidebarItem[]; title: string; sidebarFooter?: ReactNode; navbarActions?: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  return <div className="min-h-screen bg-slate-50 md:flex"><AppSidebar items={navigation} footer={sidebarFooter} collapsed={sidebarCollapsed} onCollapsedChange={() => setSidebarCollapsed((collapsed) => !collapsed)} className="hidden md:flex" /><div className="min-w-0 flex-1"><AppNavbar title={title} actions={navbarActions} /><main className="mx-auto max-w-7xl p-5 sm:p-7">{children}</main></div></div>;
}
