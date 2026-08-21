import type { ReactNode } from "react";

/** Route group reserved for unauthenticated Supabase Auth screens. */
export default function AuthenticationRouteLayout({ children }: { children: ReactNode }) {
  return children;
}
