import Link from "next/link";
import { ShieldX } from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata = { title: "Not authorized" };

export default function UnauthorizedPage() {
  return <main className="grid min-h-screen place-items-center bg-slate-50 p-6"><section className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"><ShieldX className="mx-auto size-10 text-red-700" /><h1 className="mt-5 text-2xl font-black">Not authorized</h1><p className="mt-3 text-sm leading-6 text-slate-600">Your signed-in account does not have permission to open this route.</p><Button className="mt-6" asChild><Link href="/account">Account</Link></Button></section></main>;
}
