import Link from "next/link";
import { Bell, UserRound } from "lucide-react";

import { requireActiveUser } from "@/lib/auth/current-user";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { NotificationList } from "@/features/emergency-requests/notification-list";
import { getNotifications } from "@/features/emergency-requests/history";

export const metadata = { title: "Notifications" };

export default async function ResidentNotificationsPage() {
  await requireActiveUser(["resident"]);
  const notifications = await getNotifications();
  const navigation = [{ label: "Overview", href: "/resident", icon: "home" as const }, { label: "Request history", href: "/resident/history", icon: "history" as const }, { label: "Notifications", href: "/resident/notifications", icon: "notifications" as const, active: true }];
  return <DashboardLayout title="Resident workspace" navigation={navigation} sidebarFooter={<Link href="/settings" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"><UserRound className="size-4" />Settings</Link>}><Breadcrumbs items={[{ label: "Resident", href: "/resident" }, { label: "Notifications" }]} /><PageHeader className="mt-5" eyebrow="Resident updates" title="Notifications" description="Review updates related to your transportation coordination requests." /><Card className="mt-7"><CardContent className="p-6">{notifications.length === 0 ? <EmptyState icon={Bell} title="No notifications yet" description="Updates about your requests will appear here." className="min-h-56" /> : <NotificationList notifications={notifications} />}</CardContent></Card></DashboardLayout>;
}
