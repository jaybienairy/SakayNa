"use client";

import Link from "next/link";
import { markNotificationRead } from "./history-actions";

type NotificationItem = { id: string; request_id: string | null; title: string; body: string; type: string; read_at: string | null; created_at: string };
function formatDate(value: string) { return new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value)); }

export function NotificationList({ notifications }: { notifications: NotificationItem[] }) {
  return <div className="divide-y divide-slate-100">{notifications.map((notification) => <article key={notification.id} className={`py-4 first:pt-0 ${notification.read_at ? "" : "rounded-lg bg-emerald-50/60 px-3"}`}><div className="flex gap-3"><span className={`mt-1.5 size-2 shrink-0 rounded-full ${notification.read_at ? "bg-slate-300" : "bg-emerald-600"}`} aria-label={notification.read_at ? "Read" : "Unread"} /><div className="min-w-0 flex-1"><div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm font-bold text-slate-900">{notification.title}</p><p className="text-xs text-slate-500">{formatDate(notification.created_at)}</p></div><p className="mt-1 text-sm leading-5 text-slate-600">{notification.body}</p><div className="mt-3 flex gap-3 text-xs font-semibold">{notification.request_id && <Link href={`/resident/history/${notification.request_id}`} className="text-emerald-800 hover:underline" onClick={() => { if (!notification.read_at) void markNotificationRead({ notificationId: notification.id }); }}>View request</Link>}{!notification.read_at && <button type="button" onClick={() => void markNotificationRead({ notificationId: notification.id })} className="text-emerald-800 hover:underline">Mark as read</button>}</div></div></div></article>)}</div>;
}
