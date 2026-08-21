import Link from "next/link";
import { ArrowLeft, CircleHelp, Info, Settings, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileSettingsForm } from "@/features/settings/profile-settings-form";
import { requireActiveUser } from "@/lib/auth/current-user";

export const metadata = { title: "Settings" };

const faqs = [
  ["What is Sakay Na?", "Sakay Na is a Toledo City platform that coordinates emergency transportation requests between residents and authorized city personnel."],
  ["Does Sakay Na replace emergency hotlines?", "No. For immediate danger or an urgent police, fire, or medical emergency, contact the appropriate official emergency service first."],
  ["Who can view my request information?", "Your request is available only to you and authorized city personnel who coordinate transportation and resources."],
  ["How will I receive updates?", "Request status updates and other important information appear in your Sakay Na notifications."],
];

export default async function SettingsPage() {
  const user = await requireActiveUser(["resident"]);
  return <main className="min-h-screen bg-slate-50 px-5 py-8 sm:px-8 sm:py-12"><div className="mx-auto max-w-4xl">
    <Button variant="ghost" asChild className="-ml-3 gap-2"><Link href="/resident"><ArrowLeft className="size-4" />Back to dashboard</Link></Button>
    <header className="mt-7 flex items-start gap-4"><span className="grid size-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-800"><Settings className="size-6" /></span><div><p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">Resident account</p><h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Settings</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Manage your profile information and learn how Sakay Na supports transport coordination.</p></div></header>

    <section className="mt-8"><Card><CardHeader><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><UserRound className="size-5" /></span><div><CardTitle>Profile information</CardTitle><CardDescription>Keep your contact details and barangay current so authorized city personnel can coordinate with you.</CardDescription></div></div></CardHeader><CardContent><p className="mb-5 text-sm text-slate-600">Email: <span className="font-semibold text-slate-900">{user.email}</span></p><ProfileSettingsForm defaults={{ fullName: user.profile.fullName, phoneNumber: user.profile.phoneNumber ?? "", barangay: user.profile.barangay ?? "Awihao" }} /></CardContent></Card></section>

    <section className="mt-6"><Card><CardHeader><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-sky-50 text-sky-700"><CircleHelp className="size-5" /></span><div><CardTitle>Frequently asked questions</CardTitle><CardDescription>Helpful answers about using Sakay Na.</CardDescription></div></div></CardHeader><CardContent><dl className="divide-y divide-slate-100">{faqs.map(([question, answer]) => <div key={question} className="py-4 first:pt-0 last:pb-0"><dt className="font-bold text-slate-900">{question}</dt><dd className="mt-1 text-sm leading-6 text-slate-600">{answer}</dd></div>)}</dl></CardContent></Card></section>

    <section className="mt-6"><Card className="border-emerald-100 bg-emerald-50/50"><CardHeader><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-emerald-100 text-emerald-700"><Info className="size-5" /></span><div><CardTitle>About Sakay Na</CardTitle><CardDescription>Integrated emergency transport and resource coordination for Toledo City.</CardDescription></div></div></CardHeader><CardContent><p className="text-sm leading-6 text-slate-700">Sakay Na helps residents submit transportation coordination requests, while authorized city personnel manage dispatch and resource availability. It is not a replacement for police, fire, ambulance, or emergency hotline services.</p></CardContent></Card></section>
  </div></main>;
}
