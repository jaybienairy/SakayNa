"use client";

import Link from "next/link";
import { LocateFixed, MapPin, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitEmergencyRequest } from "./actions";
import { emergencyRequestSchema, type EmergencyRequestValues } from "./schema";

type Category = { id: number; label: string; description: string | null };

export function EmergencyRequestForm({ categories, defaults }: { categories: Category[]; defaults: { fullName: string; phoneNumber: string | null; barangay: string | null } }) {
  const [locationState, setLocationState] = useState<{ status: "idle" | "loading" | "ready" | "error"; message?: string }>({ status: "idle" });
  const [submission, setSubmission] = useState<{ error?: string; reference?: string }>({});
  const form = useForm<EmergencyRequestValues>({ resolver: zodResolver(emergencyRequestSchema), defaultValues: { categoryId: 0, requestedForName: defaults.fullName, requestedForPhone: defaults.phoneNumber ?? "", passengerCount: 1, requiresWheelchair: false, requiresStretcher: false, medicalOrAccessibilityNotes: "", requestDetails: "", addressLine: "", barangay: defaults.barangay ?? "", landmark: "", latitude: undefined, longitude: undefined } });

  function captureLocation() {
    if (!navigator.geolocation) { setLocationState({ status: "error", message: "This browser cannot provide your current location." }); return; }
    setLocationState({ status: "loading" });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { form.setValue("latitude", coords.latitude, { shouldValidate: true }); form.setValue("longitude", coords.longitude, { shouldValidate: true }); setLocationState({ status: "ready", message: "Current location captured. You can now submit the request." }); },
      () => setLocationState({ status: "error", message: "Location access was not granted. Allow location access to submit a request without a map." }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }

  async function onSubmit(values: EmergencyRequestValues) {
    setSubmission({});
    const result = await submitEmergencyRequest(values);
    setSubmission(result);
  }

  if (submission.reference) return <Card><CardHeader><div className="flex size-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-800"><Send className="size-5" /></div><CardTitle className="mt-4">Request submitted</CardTitle><CardDescription>Your reference number is <strong className="text-slate-900">{submission.reference}</strong>. Authorized city personnel will review your request.</CardDescription></CardHeader><CardContent><Button asChild><Link href="/resident">Return to resident dashboard</Link></Button></CardContent></Card>;

  return <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
    <Card><CardHeader><CardTitle>Transport request details</CardTitle><CardDescription>Provide enough detail for Toledo City personnel to assess and coordinate your transportation request.</CardDescription></CardHeader><CardContent className="grid gap-5 md:grid-cols-2"><FormField id="categoryId" label="Request category" error={form.formState.errors.categoryId?.message}><select id="categoryId" className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20" {...form.register("categoryId", { valueAsNumber: true })}><option value={0}>Select a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}</select></FormField><FormField id="passengerCount" label="Number of passengers" error={form.formState.errors.passengerCount?.message}><Input id="passengerCount" type="number" min={1} max={20} {...form.register("passengerCount", { valueAsNumber: true })} /></FormField><div className="md:col-span-2"><FormField id="requestDetails" label="Emergency transport details" hint="Explain the transport need, timing, and any relevant situation details." error={form.formState.errors.requestDetails?.message}><Textarea id="requestDetails" placeholder="Describe the transport assistance needed…" {...form.register("requestDetails")} /></FormField></div></CardContent></Card>

    <Card><CardHeader><CardTitle>Passenger and contact information</CardTitle><CardDescription>Provide a contact person who can receive updates about this request.</CardDescription></CardHeader><CardContent className="grid gap-5 md:grid-cols-2"><FormField id="requestedForName" label="Passenger name" error={form.formState.errors.requestedForName?.message}><Input id="requestedForName" autoComplete="name" {...form.register("requestedForName")} /></FormField><FormField id="requestedForPhone" label="Contact number" error={form.formState.errors.requestedForPhone?.message}><Input id="requestedForPhone" type="tel" autoComplete="tel" {...form.register("requestedForPhone")} /></FormField></CardContent></Card>

    <Card><CardHeader><CardTitle>Accessibility requirements</CardTitle><CardDescription>Select any support needed for safe transportation coordination.</CardDescription></CardHeader><CardContent className="space-y-4"><label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-4 transition hover:bg-slate-50"><input type="checkbox" className="mt-0.5 size-4 accent-emerald-700" {...form.register("requiresWheelchair")} /><span><span className="block text-sm font-bold text-slate-900">Wheelchair accommodation</span><span className="mt-1 block text-sm text-slate-500">A wheelchair-accessible vehicle or transport arrangement is needed.</span></span></label><label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-4 transition hover:bg-slate-50"><input type="checkbox" className="mt-0.5 size-4 accent-emerald-700" {...form.register("requiresStretcher")} /><span><span className="block text-sm font-bold text-slate-900">Stretcher accommodation</span><span className="mt-1 block text-sm text-slate-500">A stretcher-capable transport arrangement is needed.</span></span></label><FormField id="medicalOrAccessibilityNotes" label="Additional accessibility notes" hint="Do not include information you do not want shared with authorized city responders." error={form.formState.errors.medicalOrAccessibilityNotes?.message}><Textarea id="medicalOrAccessibilityNotes" className="min-h-20" {...form.register("medicalOrAccessibilityNotes")} /></FormField></CardContent></Card>

    <Card><CardHeader><CardTitle>Pickup location</CardTitle><CardDescription>A map is not required. Enter the pickup address and securely share your device location to help coordinate the response.</CardDescription></CardHeader><CardContent className="grid gap-5 md:grid-cols-2"><div className="md:col-span-2"><FormField id="addressLine" label="Pickup address" error={form.formState.errors.addressLine?.message}><Input id="addressLine" autoComplete="street-address" placeholder="House/building number, street, sitio or subdivision" {...form.register("addressLine")} /></FormField></div><FormField id="barangay" label="Barangay" error={form.formState.errors.barangay?.message}><Input id="barangay" {...form.register("barangay")} /></FormField><FormField id="landmark" label="Nearest landmark (optional)" error={form.formState.errors.landmark?.message}><Input id="landmark" placeholder="School, church, store, or other landmark" {...form.register("landmark")} /></FormField><div className="md:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-4"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p className="flex items-center gap-2 text-sm font-bold text-slate-900"><MapPin className="size-4 text-emerald-700" />Device location</p><p className="mt-1 text-sm text-slate-500">Location is only submitted with this request and is visible to authorized city personnel.</p></div><Button type="button" variant="outline" onClick={captureLocation} disabled={locationState.status === "loading"}><LocateFixed className="mr-2 size-4" />{locationState.status === "loading" ? "Capturing…" : locationState.status === "ready" ? "Location captured" : "Use my location"}</Button></div>{locationState.message && <p className={`mt-3 text-xs font-medium ${locationState.status === "error" ? "text-red-700" : "text-emerald-700"}`}>{locationState.message}</p>}{(form.formState.errors.latitude || form.formState.errors.longitude) && <p className="mt-3 text-xs font-medium text-red-700">Use your current location before submitting the request.</p>}</div></CardContent></Card>

    <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950"><strong>Important:</strong> Sakay Na does not replace police, fire, ambulance services, or official emergency hotlines. For immediate danger or life-threatening emergencies, contact the appropriate emergency service first.</div>
    {submission.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{submission.error}</p>}
    <div className="flex flex-wrap items-center gap-3"><Button type="submit"><Send className="mr-2 size-4" />Submit transport request</Button><Button type="button" variant="ghost" asChild><Link href="/resident">Cancel</Link></Button></div>
  </form>;
}
