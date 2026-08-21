import { redirect } from "next/navigation";

export const metadata = { title: "Settings" };

export default function AccountPage() {
  redirect("/settings");
}
