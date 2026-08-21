"use client";

import { useState } from "react";
import { Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { cancelResidentRequest } from "./history-actions";

export function CancelRequestDialog({ requestId }: { requestId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  async function cancel() { setIsSubmitting(true); setError(undefined); const result = await cancelResidentRequest({ requestId, reason }); if (result.error) setError(result.error); else setOpen(false); setIsSubmitting(false); }
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="outline" className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"><Ban className="mr-2 size-4" />Cancel request</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Cancel this request?</DialogTitle><DialogDescription>You can cancel only while it has not been assigned to a driver. This action will be recorded in the request timeline.</DialogDescription></DialogHeader><label className="space-y-2 text-sm font-semibold text-slate-800">Reason for cancellation<Textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Briefly explain why this request is no longer needed." /></label>{error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}<DialogFooter><Button variant="ghost" onClick={() => setOpen(false)}>Keep request</Button><Button onClick={cancel} disabled={isSubmitting}>{isSubmitting ? "Cancelling…" : "Confirm cancellation"}</Button></DialogFooter></DialogContent></Dialog>;
}
