"use server";

import { revalidatePath } from "next/cache";

import { requireActiveUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import { emergencyRequestSchema } from "./schema";

export type SubmitRequestResult = { error?: string; reference?: string };

export async function submitEmergencyRequest(values: unknown): Promise<SubmitRequestResult> {
  await requireActiveUser(["resident"]);
  const parsed = emergencyRequestSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the request details and try again." };

  const value = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_emergency_request", {
    p_category_id: value.categoryId,
    p_requested_for_name: value.requestedForName,
    p_requested_for_phone: value.requestedForPhone,
    p_passenger_count: value.passengerCount,
    p_requires_wheelchair: value.requiresWheelchair,
    p_requires_stretcher: value.requiresStretcher,
    p_medical_or_accessibility_notes: value.medicalOrAccessibilityNotes ?? "",
    p_request_details: value.requestDetails,
    p_address_line: value.addressLine,
    p_barangay: value.barangay,
    p_landmark: value.landmark ?? "",
    p_latitude: value.latitude,
    p_longitude: value.longitude,
    p_location_source: "device_gps",
  });

  if (error || !data?.[0]) return { error: error?.message ?? "Unable to submit the request. Please try again." };
  revalidatePath("/resident");
  return { reference: data[0].public_reference };
}
