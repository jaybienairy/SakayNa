import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type BreadcrumbItem = { label: string; href?: string };
export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) { return <nav aria-label="Breadcrumb"><ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">{items.map((item, index) => <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">{index > 0 && <ChevronRight className="size-4 text-slate-300" aria-hidden="true" />}{item.href ? <Link href={item.href} className="hover:text-emerald-700 hover:underline">{item.label}</Link> : <span className="font-medium text-slate-700" aria-current="page">{item.label}</span>}</li>)}</ol></nav>; }
