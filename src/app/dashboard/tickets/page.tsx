import type { Metadata } from "next";
import DashboardShell from "../../../feachers/user/DashboardShell";
import TicketsDashboard from "../../../feachers/user/TicketsDashboard";

export const metadata: Metadata = {
  title: "تیکت پشتیبانی | ایران خانه",
  description: "ارسال تیکت و گفتگوی مستقیم با تیم پشتیبانی ایران خانه",
};

export default function UserTicketsPage() {
  return (
    <DashboardShell>
      <TicketsDashboard />
    </DashboardShell>
  );
}
