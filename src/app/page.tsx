import Image from "next/image";
import Link from "next/link";
import { Activity, Ambulance, ArrowRight, BarChart3, ClipboardCheck, MapPin, ShieldCheck, Smartphone, UsersRound } from "lucide-react";

import { SakayNaLogo } from "@/components/brand/sakay-na-logo";
import { Button } from "@/components/ui/button";

const features = [
  { icon: Smartphone, title: "Simple request access", description: "Residents can securely submit a transport coordination request from any connected device." },
  { icon: Ambulance, title: "Coordinated transport", description: "City personnel can match requests with appropriate available vehicles and drivers." },
  { icon: MapPin, title: "Location-aware support", description: "Clear pickup details help responders coordinate transportation within Toledo City." },
  { icon: Activity, title: "Incident readiness", description: "Supports organized transport coordination during approved city emergency operations." },
  { icon: BarChart3, title: "Operational insight", description: "A secure data foundation supports service monitoring and resource planning." },
  { icon: ShieldCheck, title: "Accountable access", description: "Resident, driver, dispatcher, and administrator access is protected by role-based controls." },
];

const steps = [
  { number: "01", title: "Create an account", description: "Register your secure Sakay Na account." },
  { number: "02", title: "Submit a request", description: "Provide your pickup details and transport needs." },
  { number: "03", title: "City coordination", description: "Authorized staff review and arrange a response." },
  { number: "04", title: "Follow the status", description: "Receive clear updates as the request progresses." },
];

export default function Home() {
  return (
    <main className="overflow-hidden bg-[#f7f8f5] text-[#103c34]">
      <header className="border-t-4 border-[#153f35] bg-white">
        <div className="mx-auto flex h-[72px] max-w-[1040px] items-center justify-between px-5 sm:px-8">
          <SakayNaLogo />
          <nav className="flex items-center gap-2" aria-label="Account navigation">
            <Button variant="outline" size="sm" asChild><Link href="/login">Log in</Link></Button>
            <Button size="sm" asChild><Link href="/register">Create account</Link></Button>
          </nav>
        </div>
      </header>

      <section className="relative isolate bg-[#0b7858] text-white">
        <div className="absolute inset-y-0 left-0 w-1/3 bg-[#087657]" />
        <div className="absolute inset-y-0 right-0 w-[23%] bg-[#0b7355]" />
        <div className="absolute -bottom-28 left-[34%] size-56 rounded-full border-[24px] border-[#108263]/40" />
        <div className="absolute -right-20 top-9 size-52 rounded-full bg-[#148566]/40" />
        <div className="relative mx-auto grid max-w-[1040px] gap-10 px-5 py-16 sm:px-8 md:grid-cols-[1.14fr_0.86fr] md:items-center md:py-14">
          <div className="relative z-10 max-w-[560px]">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-emerald-100">Toledo City emergency transport coordination</p>
            <h1 className="mt-4 max-w-[500px] text-4xl font-black leading-[0.92] tracking-[-0.055em] sm:text-5xl">READY. RELIABLE. TOLEDO.</h1>
            <p className="mt-5 max-w-[470px] text-sm font-medium leading-6 text-emerald-50 sm:text-[15px]">Sakay Na connects residents with authorized city teams to coordinate emergency transportation requests, available drivers, and vehicle resources.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" className="bg-white text-[#0a7556] hover:bg-emerald-50" asChild><Link href="/register">Get started <ArrowRight className="ml-2 size-4" /></Link></Button>
              <Button size="lg" variant="outline" className="border-emerald-200 bg-transparent text-white hover:bg-white/10 hover:text-white" asChild><Link href="#how-it-works">How it works</Link></Button>
            </div>
          </div>
          <div className="relative z-10 mx-auto w-full max-w-[330px] rounded-xl bg-[#fbfcfa] p-8 shadow-[0_18px_35px_rgba(0,53,40,0.18)] sm:p-10">
            <div className="relative mx-auto aspect-square max-w-[190px] overflow-hidden rounded-full bg-[#eef5f0]">
              <Image src="/brand/sakay-na-icon.png" alt="Sakay Na shield and forward-arrow mark" fill sizes="190px" className="object-contain mix-blend-multiply" priority />
            </div>
            <p className="mt-5 text-center text-xs font-bold uppercase tracking-[0.13em] text-[#386658]">Sakay Na · Toledo City</p>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-[1040px] px-5 py-14 sm:px-8 sm:py-16">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#15785b]">One coordinated platform</p>
        <h2 className="mt-2 text-3xl font-black tracking-[-0.045em] text-[#103c34] sm:text-4xl">Built for clear city coordination.</h2>
        <p className="mt-2 max-w-xl text-sm text-slate-500">Focused tools for residents, drivers, and authorized Toledo City personnel.</p>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article key={title} className="rounded-lg border border-[#dce7e1] bg-white p-5 shadow-[0_3px_9px_rgba(14,60,48,0.07)] transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="grid size-7 place-items-center rounded-md bg-[#07815e] text-white"><Icon className="size-4" aria-hidden="true" /></span>
              <h3 className="mt-3 text-[15px] font-extrabold tracking-[-0.025em] text-[#073e33]">{title}</h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-500">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="border-y border-[#dce7e1] bg-white">
        <div className="mx-auto max-w-[1040px] px-5 py-14 sm:px-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#15785b]">For residents</p>
          <div className="mt-2 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><h2 className="text-3xl font-black tracking-[-0.045em] text-[#103c34]">How Sakay Na works</h2><p className="mt-2 text-sm text-slate-500">A simple path from submitted request to coordinated response.</p></div><UsersRound className="hidden size-9 text-[#0b7858] sm:block" aria-hidden="true" /></div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => <article key={step.number} className="rounded-lg border border-[#dce7e1] bg-[#fbfcfa] p-5"><span className="grid size-9 place-items-center rounded-full bg-[#0b7858] text-xs font-black text-white">{step.number}</span><h3 className="mt-4 text-sm font-extrabold text-[#073e33]">{step.title}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{step.description}</p></article>)}
          </div>
          <div className="mt-7 rounded-lg border-l-4 border-amber-500 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-950"><strong>Important:</strong> Sakay Na does not replace police, fire, ambulance services, or official emergency hotlines. For immediate danger or life-threatening emergencies, contact the appropriate emergency service first.</div>
        </div>
      </section>

      <footer className="bg-[#102d2b] text-emerald-50">
        <div className="mx-auto max-w-[1040px] px-5 py-10 sm:px-8"><div className="grid gap-8 sm:grid-cols-[1.8fr_1fr_1fr]"><div><SakayNaLogo className="[&>span]:text-white" /><p className="mt-4 max-w-xs text-xs leading-5 text-emerald-100">Integrated emergency transport and resource coordination for Toledo City.</p></div><div><h2 className="text-xs font-bold uppercase tracking-wider text-emerald-200">Platform</h2><ul className="mt-3 space-y-2 text-xs text-emerald-50"><li><Link href="/login" className="hover:underline">Sign in</Link></li><li><Link href="/register" className="hover:underline">Create account</Link></li><li><Link href="#how-it-works" className="hover:underline">How it works</Link></li></ul></div><div><h2 className="text-xs font-bold uppercase tracking-wider text-emerald-200">Emergency notice</h2><p className="mt-3 text-xs leading-5 text-emerald-50">For immediate emergencies, contact official emergency services.</p><ClipboardCheck className="mt-3 size-5 text-emerald-300" aria-hidden="true" /></div></div><div className="mt-8 border-t border-white/20 pt-4 text-center text-[10px] text-emerald-100">© {new Date().getFullYear()} Sakay Na · Toledo City</div></div>
      </footer>
    </main>
  );
}
