import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { requireActiveUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { EmergencyRequestForm } from "@/features/emergency-requests/request-form";

export const metadata = { title: "Emergency transport request" };

export default async function EmergencyRequestPage() {
  const [user, supabase] = await Promise.all([requireActiveUser(["resident"]), createClient()]);
  const { data: categories, error } = await supabase.from("request_categories").select("id, label, description").eq("is_active", true).order("sort_order");
  if (error) throw new Error("Unable to load request categories.");

  return <main className="min-h-screen bg-slate-50"><header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-[73px] max-w-5xl items-center px-5 sm:px-8"><Button variant="ghost" asChild><Link href="/resident"><ArrowLeft className="mr-2 size-4" />Back to dashboard</Link></Button></div></header><div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10"><Breadcrumbs items={[{ label: "Resident", href: "/resident" }, { label: "Transport request" }]} /><PageHeader className="mt-5" eyebrow="Resident request" title="Request emergency transportation" description="Send a transportation coordination request to authorized Toledo City personnel. Complete all required details carefully." /><div className="mt-7"><EmergencyRequestForm categories={categories ?? []} defaults={{ fullName: user.profile.fullName, phoneNumber: user.profile.phoneNumber, barangay: user.profile.barangay }} /></div></div></main>;
}
