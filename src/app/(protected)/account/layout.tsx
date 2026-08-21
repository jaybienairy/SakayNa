import type { ReactNode } from "react";
import { requireActiveUser } from "@/lib/auth/current-user";

export default async function ProtectedAccountLayout({ children }: { children: ReactNode }) {
  await requireActiveUser();
  return children;
}
