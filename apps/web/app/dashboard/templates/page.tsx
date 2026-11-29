import { LayoutTemplate } from "lucide-react";
import DashboardShell from "~/components/dashboard/DashboardShell";
import PageHeader from "~/components/dashboard/PageHeader";
import NotBuiltYet from "~/components/dashboard/NotBuiltYet";

export default function TemplatesPage() {
  return (
    <DashboardShell>
      <PageHeader title="Templates" />
      <NotBuiltYet
        icon={<LayoutTemplate />}
        planned="This page is meant to hold ready-made forms, such as feedback or event sign-ups, that you can copy and edit."
        meanwhile="For now, create a form from scratch and add your own questions."
        action={{ href: "/dashboard?create=1", label: "Create a form" }}
      />
    </DashboardShell>
  );
}
