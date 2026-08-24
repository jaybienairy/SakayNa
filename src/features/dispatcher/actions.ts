"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireActiveUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";

const assignmentSchema = z.object({ requestId: z.string().uuid() });
const assignableStatuses = ["submitted", "under_review", "awaiting_dispatch"] as const;

export type AssignNextDriverResult = { error?: string; success?: true };

/** Assign the next verified available driver and a compatible available vehicle. */
export async function assignNextAvailableDriver(input: unknown): Promise<AssignNextDriverResult> {
  const dispatcher = await requireActiveUser(["dispatcher", "administrator"]);
  const parsed = assignmentSchema.safeParse(input);
  if (!parsed.success) return { error: "This request is no longer valid. Refresh the queue and try again." };

  const supabase = await createClient();
  const { data: request, error: requestError } = await supabase
    .from("emergency_requests")
    .select("id, status, passenger_count, requires_wheelchair, requires_stretcher")
    .eq("id", parsed.data.requestId)
    .in("status", assignableStatuses)
    .single();
  if (requestError || !request) return { error: "This request is no longer waiting for dispatch." };

  const [{ data: drivers, error: driversError }, { data: vehicles, error: vehiclesError }] = await Promise.all([
    supabase.from("drivers").select("user_id").eq("is_verified", true).eq("duty_status", "available").order("updated_at", { ascending: true }).limit(1),
    supabase.from("vehicles").select("id, passenger_capacity, wheelchair_capacity, has_stretcher").eq("status", "available").gte("passenger_capacity", request.passenger_count).order("updated_at", { ascending: true }),
  ]);
  if (driversError || !drivers?.[0]) return { error: "No verified driver is currently available." };
  if (vehiclesError) return { error: "Available vehicles could not be checked. Try again." };

  const vehicle = vehicles?.find((candidate) =>
    (!request.requires_wheelchair || candidate.wheelchair_capacity > 0) &&
    (!request.requires_stretcher || candidate.has_stretcher),
  );
  if (!vehicle) return { error: "No available vehicle meets this request's accessibility requirements." };

  const timestamp = new Date().toISOString();
  const { data: updatedRequest, error: updateRequestError } = await supabase
    .from("emergency_requests")
    .update({ status: "assigned", reviewed_by: dispatcher.id, reviewed_at: timestamp })
    .eq("id", request.id)
    .in("status", assignableStatuses)
    .select("id")
    .maybeSingle();
  if (updateRequestError || !updatedRequest) return { error: "This request was updated by another dispatcher. Refresh the queue." };

  const { error: assignmentError } = await supabase.from("assignments").insert({ request_id: request.id, driver_id: drivers[0].user_id, vehicle_id: vehicle.id, assigned_by: dispatcher.id, status: "offered" });
  if (assignmentError) {
    await supabase.from("emergency_requests").update({ status: request.status }).eq("id", request.id).eq("status", "assigned");
    return { error: "That driver or vehicle was just assigned elsewhere. Refresh and try again." };
  }

  const { error: vehicleError } = await supabase.from("vehicles").update({ status: "reserved", current_driver_id: drivers[0].user_id }).eq("id", vehicle.id).eq("status", "available");
  if (vehicleError) return { error: "The request was assigned, but the vehicle status could not be refreshed." };

  const { error: driverError } = await supabase.from("drivers").update({ duty_status: "assigned" }).eq("user_id", drivers[0].user_id).eq("duty_status", "available");
  if (driverError) return { error: "The request was assigned, but the driver availability could not be refreshed." };

  revalidatePath("/dispatcher");
  return { success: true };
}
