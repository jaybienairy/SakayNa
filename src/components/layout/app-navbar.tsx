import type { ReactNode } from "react";
import { Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkspaceUserMenu, type WorkspaceUserMenuProps } from "./workspace-user-menu";
import { SakayNaLogo } from "@/components/brand/sakay-na-logo";
import { ThemeToggle } from "./theme-toggle";

export function AppNavbar({ title = "Workspace", actions, userMenu, onMenuClick, showBrand = false }: { title?: string; actions?: ReactNode; userMenu?: WorkspaceUserMenuProps; onMenuClick?: () => void; showBrand?: boolean }) {
  return <header className="flex h-[73px] items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-950 sm:px-7"><div className="flex items-center gap-3">{onMenuClick && <Button variant="ghost" size="sm" className="md:hidden" onClick={onMenuClick} aria-label="Open navigation"><Menu className="size-5" /></Button>}{showBrand ? <SakayNaLogo href="/dispatcher" /> : title ? <p className="text-sm font-bold text-slate-900 dark:text-white">{title}</p> : null}</div><div className="flex items-center gap-2">{actions}<Button variant="ghost" size="sm" aria-label="Notifications"><Bell className="size-4" /></Button><ThemeToggle />{userMenu && <WorkspaceUserMenu {...userMenu} />}</div></header>;
}
