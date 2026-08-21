import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

export function FormField({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}{hint && !error && <p className="text-xs text-slate-500">{hint}</p>}{error && <p className="text-xs font-medium text-red-700" role="alert">{error}</p>}</div>;
}
