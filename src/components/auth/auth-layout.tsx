import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

export function AuthLayout({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-[1fr_0.9fr]">
      <section className="hidden bg-emerald-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="text-sm font-extrabold tracking-[0.2em]">SAKAY NA</Link>
        <div><p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-200">Toledo City</p><h1 className="mt-4 max-w-md text-4xl font-black tracking-tight">A secure account for city transport coordination.</h1></div>
        <p className="max-w-md text-sm leading-6 text-emerald-100">Sakay Na does not replace police, fire, ambulance, or emergency hotlines.</p>
      </section>
      <section className="relative flex items-center justify-center px-5 py-12 sm:px-8">
        <Link href="/" className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 sm:left-8 sm:top-8" aria-label="Back to Sakay Na home">
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Back to home</span>
        </Link>
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><h1 className="text-2xl font-black tracking-tight text-slate-950">{title}</h1><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p><div className="mt-7">{children}</div></div>
      </section>
    </main>
  );
}
