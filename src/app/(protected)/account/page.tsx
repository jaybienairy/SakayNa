import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import { requireActiveUser } from "@/lib/auth/current-user";
import { roleLabels } from "@/lib/auth/roles";

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireActiveUser();

  return <main className="grid min-h-screen place-items-center bg-slate-50 p-6"><section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"><p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-700">Secure account</p><h1 className="mt-2 text-2xl font-black tracking-tight">You are signed in</h1><dl className="mt-5 space-y-3 text-sm"><div><dt className="font-semibold text-slate-500">Name</dt><dd className="text-slate-900">{user.profile.fullName}</dd></div><div><dt className="font-semibold text-slate-500">Email</dt><dd className="text-slate-900">{user.email}</dd></div><div><dt className="font-semibold text-slate-500">Authorized access</dt><dd className="text-slate-900">{user.roles.map((role) => roleLabels[role]).join(", ")}</dd></div></dl><form action={signOut} className="mt-7"><Button type="submit" variant="outline"><LogOut className="mr-2 size-4" />Sign out</Button></form></section></main>;
}
