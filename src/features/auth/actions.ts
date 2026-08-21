"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { isAppRole } from "@/lib/auth/roles";
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "./schemas";

type AuthResult = { error?: string; message?: string; redirectTo?: string };

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

async function origin() {
  const requestHeaders = await headers();
  const suppliedOrigin = requestHeaders.get("origin");
  if (suppliedOrigin) return suppliedOrigin;
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  return host ? `${protocol}://${host}` : "http://localhost:3000";
}

export async function signIn(values: unknown): Promise<AuthResult> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid sign-in details." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: errorMessage(error) };

  const { data: roleRows } = await supabase.from("user_roles").select("role").is("revoked_at", null);
  const roles = (roleRows ?? []).map((role) => role.role).filter(isAppRole);
  if (roles.includes("dispatcher") || roles.includes("administrator")) return { redirectTo: "/dispatcher" };
  if (data.user && roles.includes("resident")) return { redirectTo: "/resident" };
  return { redirectTo: "/account" };
}

export async function register(values: unknown): Promise<AuthResult> {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid registration details." };

  const { email, password, fullName, phoneNumber, barangay } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, phone_number: phoneNumber, barangay },
      emailRedirectTo: `${await origin()}/auth/callback?next=/resident`,
    },
  });

  if (error) return { error: errorMessage(error) };
  if (data.session && data.user) {
    await supabase.from("profiles").update({ barangay }).eq("id", data.user.id);
    return { redirectTo: "/resident" };
  }
  return { message: "Check your email to confirm your account." };
}

export async function requestPasswordReset(values: unknown): Promise<AuthResult> {
  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Enter a valid email address." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await origin()}/auth/callback?next=/reset-password`,
  });

  return error ? { error: errorMessage(error) } : { message: "If an account exists, a reset link has been sent." };
}

export async function resetPassword(values: unknown): Promise<AuthResult> {
  const parsed = resetPasswordSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  return error ? { error: errorMessage(error) } : { redirectTo: "/account" };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
