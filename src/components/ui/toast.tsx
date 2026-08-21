"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CheckCircle2, CircleAlert, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info";
type ToastItem = { id: number; title: string; description?: string; variant: ToastVariant };
type ToastContextValue = { toast: (item: Omit<ToastItem, "id">) => void };
const ToastContext = createContext<ToastContextValue | null>(null);

const toastStyles = { success: { icon: CheckCircle2, className: "border-emerald-200 bg-emerald-50 text-emerald-950" }, error: { icon: CircleAlert, className: "border-red-200 bg-red-50 text-red-950" }, info: { icon: Info, className: "border-sky-200 bg-sky-50 text-sky-950" } };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const toast = useCallback((item: Omit<ToastItem, "id">) => { const id = Date.now(); setItems((current) => [...current, { ...item, id }]); window.setTimeout(() => setItems((current) => current.filter((entry) => entry.id !== id)), 5000); }, []);
  const dismiss = (id: number) => setItems((current) => current.filter((item) => item.id !== id));
  return <ToastContext.Provider value={{ toast }}>{children}<div className="fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">{items.map((item) => { const style = toastStyles[item.variant]; const Icon = style.icon; return <div key={item.id} className={cn("flex gap-3 rounded-xl border p-4 shadow-lg", style.className)}><Icon className="mt-0.5 size-5 shrink-0" /><div className="min-w-0 flex-1"><p className="text-sm font-bold">{item.title}</p>{item.description && <p className="mt-1 text-sm opacity-80">{item.description}</p>}</div><button type="button" onClick={() => dismiss(item.id)} className="rounded p-0.5 opacity-70 hover:opacity-100" aria-label="Dismiss notification"><X className="size-4" /></button></div>; })}</div></ToastContext.Provider>;
}
export function useToast() { const context = useContext(ToastContext); if (!context) throw new Error("useToast must be used within ToastProvider."); return context; }
