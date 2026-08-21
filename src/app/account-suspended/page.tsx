import Link from "next/link";
import { ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata = { title: "Account unavailable" };

export default function AccountSuspendedPage() {
  return <main className="grid min-h-screen place-items-center bg-slate-50 p-6"><section className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"><ShieldAlert className="mx-auto size-10 text-amber-600" /><h1 className="mt-5 text-2xl font-black">Account unavailable</h1><p className="mt-3 text-sm leading-6 text-slate-600">This account is not currently authorized to access Sakay Na. Please contact an authorized city administrator for assistance.</p><Button className="mt-6" asChild><Link href="/">Return home</Link></Button></section></main>;
}
