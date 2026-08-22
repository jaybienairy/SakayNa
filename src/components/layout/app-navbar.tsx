import type { ReactNode } from "react";
import { Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkspaceUserMenu, type WorkspaceUserMenuProps } from "./workspace-user-menu";

export function AppNavbar({ title = "Workspace", actions, userMenu, onMenuClick }: { title?: string; actions?: ReactNode; userMenu?: WorkspaceUserMenuProps; onMenuClick?: () => void }) {
  return <header className="flex h-[73px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7"><div className="flex items-center gap-3">{onMenuClick && <Button variant="ghost" size="sm" className="md:hidden" onClick={onMenuClick} aria-label="Open navigation"><Menu className="size-5" /></Button>}<p className="text-sm font-bold text-slate-900">{title}</p></div><div className="flex items-center gap-2">{actions}{userMenu && <WorkspaceUserMenu {...userMenu} />}<Button variant="ghost" size="sm" aria-label="Notifications"><Bell className="size-4" /></Button></div></header>;
}
