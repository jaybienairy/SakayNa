"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import type { SidebarItem } from "./app-sidebar";
import { AppNavbar } from "./app-navbar";
import { AppSidebar } from "./app-sidebar";
import type { WorkspaceUserMenuProps } from "./workspace-user-menu";

/** Presentational shell only. Screens supply navigation, title, and content. */
export function DashboardLayout({ children, navigation = [], title, sidebarFooter, navbarActions, userMenu, showSidebar = true, contentClassName, showNavbarBrand = false }: { children: ReactNode; navigation?: SidebarItem[]; title: string; sidebarFooter?: ReactNode; navbarActions?: ReactNode; userMenu?: WorkspaceUserMenuProps; showSidebar?: boolean; contentClassName?: string; showNavbarBrand?: boolean }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  return <div className="min-h-screen bg-slate-50 dark:bg-slate-950 md:flex">{showSidebar ? <AppSidebar items={navigation} footer={sidebarFooter} collapsed={sidebarCollapsed} onCollapsedChange={() => setSidebarCollapsed((collapsed) => !collapsed)} className="hidden md:flex" /> : null}<div className="min-w-0 flex-1"><AppNavbar title={title} actions={navbarActions} userMenu={userMenu} showBrand={showNavbarBrand} /><main className={contentClassName ?? "mx-auto max-w-7xl p-5 sm:p-7"}>{children}</main></div></div>;
}
