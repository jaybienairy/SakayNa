import { createClient } from "@/lib/supabase/server";

export const cancellableStatuses = ["submitted", "under_review", "awaiting_dispatch"] as const;

export const requestStatusLabels: Record<string, string> = {
  submitted: "Submitted",
  under_review: "Under review",
  awaiting_dispatch: "Awaiting dispatch",
  assigned: "Driver assigned",
  accepted: "Assignment accepted",
  en_route: "Driver en route",
  arrived: "Driver arrived",
  transporting: "Transport in progress",
  completed: "Completed",
  cancelled: "Cancelled",
  unable_to_fulfill: "Unable to fulfill",
  escalated: "Escalated",
};

export function canResidentCancel(status: string) {
  return cancellableStatuses.includes(status as (typeof cancellableStatuses)[number]);
}

/** All reads rely on Phase 2 RLS ownership policies. */
export async function getRequestHistory() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("emergency_requests")
    .select("id, public_reference, status, priority, requested_for_name, created_at, updated_at, cancelled_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error("Unable to load request history.");
  return data ?? [];
}

export async function getRequestDetails(requestId: string) {
  const supabase = await createClient();
  const [{ data: request, error: requestError }, { data: location, error: locationError }, { data: timeline, error: timelineError }] = await Promise.all([
    supabase.from("emergency_requests").select("id, public_reference, status, priority, requested_for_name, requested_for_phone, passenger_count, requires_wheelchair, requires_stretcher, medical_or_accessibility_notes, request_details, cancellation_reason, created_at, updated_at, cancelled_at").eq("id", requestId).single(),
    supabase.from("request_locations").select("address_line, barangay, landmark").eq("request_id", requestId).maybeSingle(),
    supabase.from("trip_history").select("id, from_status, to_status, note, occurred_at").eq("request_id", requestId).order("occurred_at", { ascending: true }),
  ]);
  if (requestError || locationError || timelineError || !request) throw new Error("Unable to load request details.");
  return { request, location, timeline: timeline ?? [] };
}

export async function getNotifications() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("notifications").select("id, request_id, title, body, type, read_at, created_at").order("created_at", { ascending: false });
  if (error) throw new Error("Unable to load notifications.");
  return data ?? [];
}
