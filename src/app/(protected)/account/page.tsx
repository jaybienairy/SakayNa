import { redirect } from "next/navigation";

import { requireActiveUser } from "@/lib/auth/current-user";

export const metadata = { title: "Settings" };

export default async function AccountPage() {
  const user = await requireActiveUser();
  if (user.roles.includes("dispatcher") || user.roles.includes("administrator")) redirect("/dispatcher");
  if (user.roles.includes("resident")) redirect("/settings");
  redirect("/account-suspended");
}
