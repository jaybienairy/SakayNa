import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function ErrorState({ title = "Something went wrong", description = "Please try again. If the problem continues, contact an authorized city administrator.", action, className }: { title?: string; description?: string; action?: ReactNode; className?: string }) {
  return <div className={cn("flex min-h-56 flex-col items-center justify-center rounded-xl border border-red-100 bg-red-50 px-6 py-10 text-center", className)}><CircleAlert className="size-9 text-red-700" /><h2 className="mt-4 text-base font-bold text-red-950">{title}</h2><p className="mt-1 max-w-sm text-sm leading-6 text-red-800">{description}</p>{action && <div className="mt-5">{action}</div>}</div>;
}
