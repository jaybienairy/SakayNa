import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { DispatcherMapPanel } from "@/features/dispatcher/dispatcher-map-panel";
import { getDispatcherDashboardData } from "@/features/dispatcher/dispatcher-data";
import { requireActiveUser } from "@/lib/auth/current-user";

export const metadata = { title: "Dispatcher operations" };

export default async function DispatcherPage() {
  const user = await requireActiveUser(["dispatcher", "administrator"]);
  const data = await getDispatcherDashboardData();

  return <DashboardLayout title="" showSidebar={false} showNavbarBrand contentClassName="mx-auto w-full max-w-[1440px] p-5 sm:p-6" userMenu={{ fullName: user.profile.fullName, roleLabel: user.roles.includes("administrator") ? "Administrator" : "Dispatcher" }}><DispatcherMapPanel {...data} /></DashboardLayout>;
}
