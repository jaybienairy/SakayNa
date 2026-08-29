"use client";

import Link from "next/link";
import { Bell } from "lucide-react";

import { useToast } from "@/components/ui/toast";

export function NotificationsLink({ count }: { count: number }) {
  const { toast } = useToast();
  const className = "inline-flex h-10 items-center gap-2 rounded-lg border border-emerald-100/50 bg-white/10 px-3 text-sm font-bold text-white transition hover:bg-white/20";

  if (count > 0) return <Link prefetch href="/resident/notifications" className={className}><Bell className="size-4" />Notifications</Link>;

  return <button type="button" className={className} onClick={() => toast({ title: "No notifications yet", description: "Updates about your transportation requests will appear here.", variant: "info" })}><Bell className="size-4" />Notifications</button>;
}
