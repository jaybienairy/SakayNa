"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireActiveUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  phoneNumber: z.string().trim().min(7, "Enter a valid contact number.").max(30),
  barangay: z.string().trim().min(2, "Select your barangay.").max(120),
});

export type ProfileSettings = z.infer<typeof profileSchema>;

export async function updateResidentProfile(input: unknown): Promise<{ error?: string; success?: true }> {
  const user = await requireActiveUser(["resident"]);
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your profile information." };

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({
    full_name: parsed.data.fullName,
    phone_number: parsed.data.phoneNumber,
    barangay: parsed.data.barangay,
  }).eq("id", user.id);

  if (error) return { error: "Unable to save profile changes. Please try again." };
  revalidatePath("/resident");
  revalidatePath("/settings");
  return { success: true };
}
