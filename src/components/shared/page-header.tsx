import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, description, actions, className }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode; className?: string }) {
  return <header className={cn("flex flex-col justify-between gap-4 sm:flex-row sm:items-end", className)}><div>{eyebrow && <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">{eyebrow}</p>}<h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{description}</p>}</div>{actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}</header>;
}
