"use client";

import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { toledoBarangays } from "@/lib/constants/toledo-barangays";
import { updateResidentProfile, type ProfileSettings } from "./actions";

export function ProfileSettingsForm({ defaults }: { defaults: ProfileSettings }) {
  const { toast } = useToast();
  const [error, setError] = useState<string>();
  const form = useForm<ProfileSettings>({ defaultValues: defaults });

  async function onSubmit(values: ProfileSettings) {
    setError(undefined);
    const result = await updateResidentProfile(values);
    if (result.error) return setError(result.error);
    toast({ title: "Profile updated", description: "Your resident information has been saved.", variant: "success" });
  }

  return <form className="grid gap-5 sm:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)} noValidate>
    <Field label="Full name" error={form.formState.errors.fullName?.message}><Input autoComplete="name" {...form.register("fullName", { required: "Enter your full name." })} /></Field>
    <Field label="Phone number" error={form.formState.errors.phoneNumber?.message}><Input type="tel" autoComplete="tel" {...form.register("phoneNumber", { required: "Enter a valid contact number." })} /></Field>
    <Field label="Barangay" error={form.formState.errors.barangay?.message}><select className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20" {...form.register("barangay", { required: "Select your barangay." })}>{toledoBarangays.map((barangay) => <option key={barangay} value={barangay}>{barangay}</option>)}</select></Field>
    <div className="flex items-end"><Button type="submit" disabled={form.formState.isSubmitting} className="w-full sm:w-auto">{form.formState.isSubmitting ? "Saving…" : "Save changes"}</Button></div>
    {error && <p role="alert" className="sm:col-span-2 text-sm font-medium text-red-700">{error}</p>}
  </form>;
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return <label className="block text-sm font-semibold text-slate-800"><span>{label}</span><span className="mt-2 block">{children}</span>{error && <span className="mt-1 block text-xs font-medium text-red-700">{error}</span>}</label>;
}
