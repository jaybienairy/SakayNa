import type { ReactNode } from "react";
import { requireActiveUser } from "@/lib/auth/current-user";

export default async function ResidentLayout({ children }: { children: ReactNode }) {
  await requireActiveUser(["resident"]);
  return children;
}
