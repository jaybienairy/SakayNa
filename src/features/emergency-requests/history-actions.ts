"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireActiveUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";

const cancellationSchema = z.object({ requestId: z.string().uuid(), reason: z.string().trim().min(5, "Provide a brief cancellation reason.").max(1000) });
const notificationSchema = z.object({ notificationId: z.string().uuid() });

export async function cancelResidentRequest(input: unknown): Promise<{ error?: string; success?: true }> {
  await requireActiveUser(["resident"]);
  const parsed = cancellationSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid cancellation request." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("emergency_requests")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString(), cancellation_reason: parsed.data.reason })
    .eq("id", parsed.data.requestId)
    .in("status", ["submitted", "under_review", "awaiting_dispatch"])
    .select("id");
  if (error || !data?.length) return { error: "This request can no longer be cancelled. Refresh the page to see its current status." };

  revalidatePath("/resident");
  revalidatePath("/resident/history");
  revalidatePath(`/resident/history/${parsed.data.requestId}`);
  return { success: true };
}

export async function markNotificationRead(input: unknown): Promise<void> {
  await requireActiveUser(["resident"]);
  const parsed = notificationSchema.safeParse(input);
  if (!parsed.success) return;
  const supabase = await createClient();
  await supabase.from("notifications").update({ read_at: new Date().toISOString(), delivery_status: "read" }).eq("id", parsed.data.notificationId);
  revalidatePath("/resident");
  revalidatePath("/resident/notifications");
}
