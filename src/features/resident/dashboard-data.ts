import { createClient } from "@/lib/supabase/server";

const activeRequestStatuses = ["submitted", "under_review", "awaiting_dispatch", "assigned", "accepted", "en_route", "arrived", "transporting"];

/** Read-only dashboard queries. RLS limits results to the signed-in resident. */
export async function getResidentDashboardData() {
  const supabase = await createClient();
  const [{ data: requests, error: requestsError }, { data: notifications, error: notificationsError }] = await Promise.all([
    supabase.from("emergency_requests").select("id, public_reference, status, priority, created_at, updated_at").in("status", activeRequestStatuses).order("updated_at", { ascending: false }).limit(5),
    supabase.from("notifications").select("id, title, body, type, read_at, created_at").order("created_at", { ascending: false }).limit(5),
  ]);

  if (requestsError || notificationsError) throw new Error("Unable to load resident dashboard data.");
  return { requests: requests ?? [], notifications: notifications ?? [] };
}
