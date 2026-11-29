import { BarChart3 } from "lucide-react";
import DashboardShell from "~/components/dashboard/DashboardShell";
import PageHeader from "~/components/dashboard/PageHeader";
import NotBuiltYet from "~/components/dashboard/NotBuiltYet";

export default function AnalyticsPage() {
  return (
    <DashboardShell>
      <PageHeader title="Analytics" />
      <NotBuiltYet
        icon={<BarChart3 />}
        planned="This page is meant to show how many people open and answer each form over time."
        meanwhile="For now, open a form's Responses tab to see every answer it has received."
        action={{ href: "/dashboard/responses", label: "Go to responses" }}
      />
    </DashboardShell>
  );
}
